'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { Box, Flex, Heading, useToast, Image } from '@chakra-ui/react';
import Error from 'next/error';
import CuratedListABI from '@/abis/CuratedListABI.json';
import { getAssetBasicInfo } from '@/services/HashlistsProtocolService';
import { getEntries } from '@/services/CuratedListService';
import FormStepper from '@/components/FormStepper';
import CuratedListCard from '@/components/CuratedListCard';
import { ICuratedListEntry, ILSP8Asset } from '@/types/lsp8Data';
import { creationSteps, validNetworkIds } from '@/utils/utils';
import { BrowserProvider, Contract, Eip1193Provider } from 'ethers';
import { useWeb3ModalProvider } from '@web3modal/ethers/react';
import { addressToBytes32, bytes32ToAddress } from '@/utils/fieldValidations';
import { supportedNetworks } from '@/constants/supportedNetworks';
import EntriesEdit, { IEntryEdit } from '@/components/CurationEntries';

/**
 * Page Component
 *
 * This React component manages a curated list of entries.
 *
 * Key Concepts:
 *
 * 1. **Curated List**: A list of assets or entries that have been selected or approved by a curator.
 *    In this context, it's a list stored on the blockchain, where entries can be added, modified, or removed.
 *
 * 2. **Entries Delta**: The term "Delta" here refers to the difference between the current state of
 *    the curated list entries (as seen by the user) and the published state on the blockchain.
 *    This component calculates these differences (new, modified, or deleted entries)
 *    and prepares them for publishing (i.e., updating the blockchain).
 *
 * 3. **EntriesEdit Component**: This is a child component used to edit the list of entries.
 *    The entries can have different statuses such as 'new', 'modified', or 'deleted'.
 *
 * 4. **Publishing**: Refers to the process of updating the curated list on the blockchain.
 *    This involves creating, modifying, or deleting entries in a batch process.
 *
 * 5. **Error Handling**: The component includes logic to detect errors in the entries,
 *    such as invalid addresses or duplicate entries, and prevents publishing if errors are present.
 *
 */

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const { walletProvider } = useWeb3ModalProvider();
  const [isLoadingCuratedList, setIsLoadingCuratedList] =
    useState<boolean>(true);
  const [isLoadingEntries, setIsLoadingEntries] = useState<boolean>(true);
  const [isPublishingEntries, setIsPublishingEntries] =
    useState<boolean>(false);
  const [asset, setAsset] = useState<ILSP8Asset | null>(null);
  const [publishedEntries, setPublishedEntries] = useState<ICuratedListEntry[]>(
    []
  );
  const [currentTableEntries, setCurrentTableEntries] = useState<IEntryEdit[]>(
    []
  );
  const [entriesDelta, setEntriesDelta] = useState<IEntryEdit[]>([]);
  const [tableHasErrors, setTableHasErrors] = useState<boolean>(false);
  const urlNetworkId = parseInt(params.networkId as string);
  const toast = useToast();

  const fetchListEntries = useCallback(async () => {
    setIsLoadingEntries(true);
    if (params.curatedListAddress && !isLoadingCuratedList) {
      try {
        const entries = await getEntries(
          urlNetworkId,
          params.curatedListAddress as string
        );

        updatePublishedEntries(entries);
        setInitialCurrentTableEntries(entries);
      } catch (error: any) {
        console.error('Error fetching token IDs', error);
        toast({
          title: 'Error fetching token IDs',
          description: error.message,
          status: 'error',
          duration: 9000,
          isClosable: true,
        });
      } finally {
        setIsLoadingEntries(false);
      }
    }
  }, [toast, params.curatedListAddress, isLoadingCuratedList, urlNetworkId]);

  // Fetch list entry ids
  useEffect(() => {
    fetchListEntries();
  }, [
    fetchListEntries,
    urlNetworkId,
    params.curatedListAddress,
    isLoadingCuratedList,
    toast,
  ]);

  // if no errors in table get delta of entries based on differences
  // between currentTableEntries and publishedEntries around addressOfEntry
  useEffect(() => {
    if (!tableHasErrors) {
      const newEntries = currentTableEntries
        .filter(entry => {
          const address = entry.data.addressOfEntry;
          return !publishedEntries.some(
            publishedEntry => publishedEntry.addressOfEntry === address
          );
        })
        .map(
          (entry): IEntryEdit => ({
            data: entry.data,
            publishStatus: 'new',
            error: { ...entry.error },
          })
        );
      const deletedEntries = publishedEntries.filter(entry => {
        const address = entry.addressOfEntry;
        return !currentTableEntries.some(
          currentEntry => currentEntry.data.addressOfEntry === address
        );
      });
      const modifiedEntries = currentTableEntries.filter(entry => {
        const address = entry.data.addressOfEntry;
        return publishedEntries.some(
          publishedEntry =>
            publishedEntry.addressOfEntry === address &&
            entry.data.curatorNote !== publishedEntry.curatorNote
        );
      });
      const deltas = newEntries.concat(modifiedEntries).concat(
        deletedEntries.map(entry => ({
          data: entry,
          publishStatus: 'deleted',
          error: { status: false, message: '' },
        }))
      );
      setEntriesDelta(deltas);
    }
  }, [publishedEntries, currentTableEntries, tableHasErrors]);

  useEffect(() => {
    // check if there are any errors in currentTableEntries
    const errors = currentTableEntries.filter(
      entry => entry.error?.status === true
    );
    setTableHasErrors(errors.length > 0);
  }, [currentTableEntries]);

  const onEditEntry = (entry: IEntryEdit, index: number) => {
    // a current entry was deleted
    if (entry.publishStatus === 'deleted') {
      setCurrentTableEntries(prevEntries =>
        prevEntries.filter((_, i) => i !== index)
      );
      // a current entry was modified
    } else if (entry.publishStatus === 'modified') {
      if (index < currentTableEntries.length) {
        setCurrentTableEntries(prevEntries =>
          prevEntries.map((oldEntry, i) => (i === index ? entry : oldEntry))
        );
      } else {
        setCurrentTableEntries(prevEntries => [...prevEntries, entry]);
      }
    }
  };

  const publishEntries = async (): Promise<void> => {
    setIsPublishingEntries(true);
    // todo: update modified entries (relevant once curator notes are added)
    try {
      const provider = new BrowserProvider(walletProvider as Eip1193Provider);
      handlePublishRequirements(provider);
      // if UP, execute batch call for all updates at once
      const signer = await provider.getSigner();
      const payloads = [];
      const curatedListContract = new Contract(
        params.curatedListAddress,
        CuratedListABI,
        signer
      );
      for (const entry of entriesDelta) {
        // 1. create new entries
        if (entry.publishStatus === 'new') {
          payloads.push(
            curatedListContract.interface.encodeFunctionData('mint(bytes32)', [
              addressToBytes32(entry.data.addressOfEntry),
            ])
          );
        } else if (entry.publishStatus === 'deleted') {
          // 2. delete entries
          payloads.push(
            curatedListContract.interface.encodeFunctionData('burn', [
              addressToBytes32(entry.data.addressOfEntry),
              '0x',
            ])
          );
        }
      }
      const tx = await curatedListContract.batchCalls([...payloads]);
      await tx.wait();
      toast({
        title: 'List successfully published',
        description: `${payloads.length} entries updated`,
        status: 'success',
        duration: 9000,
        isClosable: true,
      });
      // reload entries
      fetchListEntries();
    } catch (error: any) {
      console.error('Error publishing entries', error);
      toast({
        title: 'Error publishing entries',
        description: error.message,
        status: 'error',
        duration: 9000,
        isClosable: true,
      });
    } finally {
      setIsPublishingEntries(false);
    }
  };

  useEffect(() => {
    const fetchCuratedList = async () => {
      setIsLoadingCuratedList(true);
      if (urlNetworkId && params.curatedListAddress) {
        try {
          const curatedListData = await getAssetBasicInfo(
            urlNetworkId,
            params.curatedListAddress as string
          );
          setAsset(curatedListData);
          setIsLoadingCuratedList(false);
        } catch (error: any) {
          console.error('Error fetching curated list', error);
          setIsLoadingCuratedList(false);
          toast({
            title: 'Error fetching curated list',
            description: error.message,
            status: 'error',
            duration: 9000,
            isClosable: true,
          });
        }
      }
    };

    fetchCuratedList();
  }, [urlNetworkId, params.curatedListAddress, toast]);

  const handlePublishRequirements = (provider: BrowserProvider | undefined) => {
    if (!provider) {
      toast({
        title: 'Provider error',
        description: 'Make sure you are connected to a wallet provider',
        status: 'error',
        duration: 9000,
        isClosable: true,
      });
      return;
    }
    if (tableHasErrors || !entriesDelta.length) {
      toast({
        title: 'Entries are invalid',
        description: 'Make sure entries have valid addresses and are unique',
        status: 'error',
        duration: 9000,
        isClosable: true,
      });
    }
  };

  const updatePublishedEntries = (entries: ICuratedListEntry[]) => {
    setPublishedEntries(
      entries.map(
        (entry: ICuratedListEntry): ICuratedListEntry => ({
          ...entry,
          addressOfEntry: bytes32ToAddress(entry.addressOfEntry).toLowerCase(),
        })
      )
    );
  };

  const setInitialCurrentTableEntries = (entries: ICuratedListEntry[]) => {
    const initialTableEntries: IEntryEdit[] = entries.map(
      (entry: ICuratedListEntry): IEntryEdit => ({
        data: {
          ...entry,
          addressOfEntry: bytes32ToAddress(entry.addressOfEntry).toLowerCase(),
        },
        publishStatus: 'published',
        error: { status: false, message: '' },
      })
    );
    setCurrentTableEntries(initialTableEntries);
  };

  const renderCuratedList = () => {
    if (isLoadingCuratedList) {
      return <Box>Loading...</Box>;
    } else if (asset) {
      return <CuratedListCard asset={asset} chainId={urlNetworkId} />;
    } else {
      return <Box>Curated list not found</Box>;
    }
  };

  if (urlNetworkId && !validNetworkIds.includes(urlNetworkId)) {
    return <Error statusCode={404} />;
  }

  return (
    <Flex
      display="flex"
      w={'100%'}
      py={6}
      px={'50px'}
      flexDirection={'column'}
      flexWrap={'wrap'}
      gap={16}
    >
      <Flex gap={90} flexDir={['column', 'column', 'row']}>
        <Flex flexDir={'column'} w={'100%'} maxWidth="230px" gap={3}>
          <Flex flexDir={'row'} w={'100%'} gap={3} alignItems={'center'}>
            <Heading
              fontSize={'lg'}
              fontWeight={600}
              fontFamily={'Tomorrow'}
              color={'#053241'}
            >
              Add curation entries
            </Heading>
            <Image
              height={'30px'}
              src={supportedNetworks[params.networkId].icon}
              alt={supportedNetworks[params.networkId].name}
            />
          </Flex>
          <FormStepper steps={creationSteps} activeStep={1} />
        </Flex>
        {renderCuratedList()}
      </Flex>
      <EntriesEdit
        entries={currentTableEntries}
        onEditEntry={onEditEntry}
        onPublishEntries={publishEntries}
        readyToPublish={!tableHasErrors && !!entriesDelta.length}
        isLoading={isLoadingEntries}
        isPublishing={isPublishingEntries}
      />
    </Flex>
  );
}
