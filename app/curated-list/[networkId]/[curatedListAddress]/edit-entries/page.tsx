'use client';
import React, { useState, useEffect } from 'react';
import { Box, Flex, Heading, useToast } from '@chakra-ui/react';
import Error from 'next/error';
import { getAssetBasicInfo } from '@/services/HashlistsProtocolService';
import { createEntry, getEntries } from '@/services/CuratedListService';
import FormStepper from '@/components/FormStepper';
import CuratedListCard from '@/components/CuratedListCard';
import { ICuratedListEntry, ILSP8Asset } from '@/types/lsp8Data';
import { creationSteps, validNetworkIds } from '@/utils/utils';
import MetaTable, { ICuratedListMetaTableEntry } from '@/components/MetaTable';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { useWeb3ModalProvider } from '@web3modal/ethers/react';
import { bytes32ToAddress } from '@/utils/fieldValidations';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const { walletProvider } = useWeb3ModalProvider();
  const [isLoadingCuratedList, setIsLoadingCuratedList] =
    useState<boolean>(true);
  const [isLoadingEntries, setIsLoadingEntries] = useState<boolean>(true);
  const [isPublishingEntries, setIsPublishingEntries] = useState<boolean>(false);
  const [asset, setAsset] = useState<ILSP8Asset | null>(null);
  const [publishedEntries, setPublishedEntries] = useState<ICuratedListEntry[]>([]);
  const [currentTableEntries, setCurrentTableEntries] = useState<ICuratedListMetaTableEntry[]>([]);
  const [entriesDelta, setEntriesDelta] = useState<ICuratedListMetaTableEntry[]>([]);
  const [tableHasErrors, setTableHasErrors] = useState<boolean>(false);
  const urlNetworkId = parseInt(params.networkId as string);
  const toast = useToast();

  // Fetch list entry ids
  useEffect(() => {
    const fetchTokenIds = async () => {
      setIsLoadingEntries(true);
      if (params.curatedListAddress && !isLoadingCuratedList) {
        try {
          const entries = await getEntries(
            urlNetworkId,
            params.curatedListAddress as string
          );
          const initialTableEntries: ICuratedListMetaTableEntry[] = entries.map((entry: ICuratedListEntry): ICuratedListMetaTableEntry => ({
            data: {...entry, addressOfEntry: bytes32ToAddress(entry.addressOfEntry).toLowerCase()},
            publishStatus: 'published',
            error: {status: false, message: ''},
          }));
          setPublishedEntries(entries.map((entry: ICuratedListEntry): ICuratedListEntry => ({
            ...entry,
            addressOfEntry: bytes32ToAddress(entry.addressOfEntry).toLowerCase(),
          })));
          setCurrentTableEntries(initialTableEntries);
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
    };

    fetchTokenIds();
  }, [urlNetworkId, params.curatedListAddress, isLoadingCuratedList, toast]);

  // if no errors in table get delta of entries based on differences between currentTableEntries and publishedEntries around addressOfEntry
  useEffect(() => {
    if (!tableHasErrors) {
      const newEntries = currentTableEntries.filter((entry) => {
        const address = entry.data.addressOfEntry;
        return !publishedEntries.some((publishedEntry) => publishedEntry.addressOfEntry === address);
      });
      const deletedEntries = publishedEntries.filter((entry) => {
        const address = entry.addressOfEntry;
        return !currentTableEntries.some((currentEntry) => currentEntry.data.addressOfEntry === address);
      });
      const modifiedEntries = currentTableEntries.filter((entry) => {
        const address = entry.data.addressOfEntry;
        return publishedEntries.some((publishedEntry) => publishedEntry.addressOfEntry === address && entry.data.curatorNote !== publishedEntry.curatorNote);
      });
      console.log("newEntries", newEntries);
      console.log("deletedEntries", deletedEntries);
      console.log("modifiedEntries", modifiedEntries);
      const deltas = newEntries.concat(modifiedEntries).concat(deletedEntries.map((entry) => ({data: entry, publishStatus: 'deleted', error: {status: false, message: ''}})));
      console.log("deltas", deltas);
      setEntriesDelta(deltas);  
    }
  }, [currentTableEntries, tableHasErrors]);

  useEffect(() => {
    // check if there are any errors in currentTableEntries
    const errors = currentTableEntries.filter((entry) => entry.error?.status === true);
    setTableHasErrors(errors.length > 0);
  }, [currentTableEntries]);

  const onEditEntry = (entry: ICuratedListMetaTableEntry, index: number) => {
    // a current entry was deleted
    if (entry.publishStatus === 'deleted') {
      setCurrentTableEntries((prevEntries) =>
        prevEntries.filter((_, i) => i !== index)
      );
    // a current entry was modified
    } else if (entry.publishStatus === 'modified') {
      if (index < currentTableEntries.length) {
        setCurrentTableEntries((prevEntries) =>
          prevEntries.map((oldEntry, i) => (i === index ? entry : oldEntry))
        );
      } else {
        setCurrentTableEntries((prevEntries) => [...prevEntries, entry]);
      }
    }
  };

  const publishEntries = async (): Promise<void> => {
    // burn deleted entries
    // create new entries
    // update modified entries (relevant once curator notes are added)
    // note: the above differs if UP is performing it vs EOA wallet
    /*
    try {
      const provider = new BrowserProvider(walletProvider as Eip1193Provider);
      if (!provider) {
        toast({
          title: 'Provider error',
          description: 'Make sure you are connected to a wallet provider',
          status: 'error',
          duration: 9000,
          isClosable: true,
        });
        return false;
      }
      if (!isValidNewEntries(entries, items)) {
        toast({
          title: 'Entries are invalid',
          description: 'Make sure entries have valid addresses and are unique',
          status: 'error',
          duration: 9000,
          isClosable: true,
        });
        return false;
      }
      for (const item of items) {
        await createEntry(
          addressToBytes32(item.addressOfEntry),
          params.curatedListAddress as string,
          provider
        ).then(() => {
          toast({
            title: 'Entry created',
            description: `Entry ${item.addressOfEntry} created successfully`,
            status: 'success',
            duration: 9000,
            isClosable: true,
            });
          setEntries((prevEntries) => [...prevEntries, item]);
        }).catch((error: any) => {
          // @ts-ignore
          throw new Error(`Error creating entry ${item.addressOfEntry}: ${error.message}`);
        });
      }
      return true;
    } catch (error: any) {
      console.error('Error creating entries', error);
      toast({
        title: 'Error creating entries',
        description: error.message,
        status: 'error',
        duration: 9000,
        isClosable: true,
      });
      return false;
    }
    */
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
          console.log('curatedListData', curatedListData);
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
          <Heading
            size={'md'}
            fontWeight={600}
            fontFamily={'Tomorrow'}
            color={'#053241'}
          >
            Curate a hashlist
          </Heading>
          <FormStepper steps={creationSteps} activeStep={1} />
        </Flex>
        {renderCuratedList()}
      </Flex>
      <MetaTable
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
