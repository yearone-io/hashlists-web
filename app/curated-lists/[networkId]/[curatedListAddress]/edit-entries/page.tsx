'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Flex,
  useToast,
  Center,
  Text,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Button,
  VStack,
} from '@chakra-ui/react';
import Error from 'next/error';
import { getAssetBasicInfo } from '@/services/HashlistsProtocolService';
import {
  getEntries,
  setEntriesData,
  updateEntries,
} from '@/services/CuratedListService';
import FormStepper from '@/components/FormStepper';
import CuratedListCard from '@/components/CuratedListCard';
import { ICuratedListEntry, ILSP8Asset } from '@/types/lsp8Data';
import { creationSteps, validNetworkIds } from '@/utils/utils';
import { BrowserProvider, Contract, Eip1193Provider } from 'ethers';
import {
  useSwitchNetwork,
  useWeb3ModalAccount,
  useWeb3ModalProvider,
} from '@web3modal/ethers/react';
import { bytes32ToAddress } from '@/utils/fieldValidations';
import { supportedNetworks } from '@/constants/supportedNetworks';
import EntriesEdit, { IEntryEdit } from '@/components/CurationEntries';
import SignInBox from '@/components/SignInBox';

/**
 * Page Component
 *
 * This React component manages a curated list of entries.
 *
 * Key Concepts:
 *
 * 1. **Curated List**: A list of curatedListInfos or entries that have been selected or approved by a curator.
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
  const {
    address: walletAddress,
    chainId: walletNetworkId,
    isConnected,
  } = useWeb3ModalAccount();
  const { switchNetwork } = useSwitchNetwork();

  const [isLoadingCuratedList, setIsLoadingCuratedList] =
    useState<boolean>(true);
  const [isUserConnected, setIsUserConnected] = useState<boolean>(false);
  const [isLoadingEntries, setIsLoadingEntries] = useState<boolean>(true);
  const [error, setError] = useState<string>();
  const [isPublishingEntries, setIsPublishingEntries] =
    useState<boolean>(false);
  const [isCollectionOwner, setIsCollectionOwner] = useState<boolean>(false);
  const [connectedNetworkId, setConnectedNetworkId] = useState<number>();

  const [curatedListInfo, setCuratedListInfo] = useState<ILSP8Asset | null>(
    null
  );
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

        updateInitialPublishedEntries(entries);
        setInitialCurrentTableEntries(entries);
      } catch (error: any) {
        console.error('Error fetching token IDs', error);
        setError(error.message);
      } finally {
        setIsLoadingEntries(false);
      }
    }
  }, [params.curatedListAddress, isLoadingCuratedList, urlNetworkId]);

  // Fetch list entry ids
  useEffect(() => {
    fetchListEntries();
  }, [
    fetchListEntries,
    urlNetworkId,
    params.curatedListAddress,
    isLoadingCuratedList,
  ]);

  // if no errors in table get delta of entries based on differences
  // between currentTableEntries and publishedEntries around addressOfEntry
  useEffect(() => {
    if (!tableHasErrors) {
      const newEntries = pickNewEntries(currentTableEntries, publishedEntries);
      const deletedEntries = pickDeletedEntries(
        currentTableEntries,
        publishedEntries
      );
      const modifiedEntries = pickModifiedEntries(
        currentTableEntries,
        publishedEntries
      );
      const deltas = pickDeltaEntries(
        newEntries,
        modifiedEntries,
        deletedEntries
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

  useEffect(() => {
    const fetchCuratedList = async () => {
      setIsLoadingCuratedList(true);
      if (urlNetworkId && params.curatedListAddress) {
        try {
          const curatedListData = await getAssetBasicInfo(
            urlNetworkId,
            params.curatedListAddress as string
          );
          setCuratedListInfo(curatedListData);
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

  useEffect(() => {
    if (curatedListInfo) {
      setIsCollectionOwner(
        curatedListInfo.creators?.length > 0 &&
          walletAddress === curatedListInfo.creators[0]
      );
    }
  }, [curatedListInfo, walletAddress]);

  useEffect(() => {
    setIsUserConnected(isConnected);
    setConnectedNetworkId(walletNetworkId);
  }, [isConnected, walletNetworkId]);

  const publishEntries = async (): Promise<void> => {
    setIsPublishingEntries(true);
    // todo: update modified entries (relevant once curator notes are added)
    try {
      const provider = new BrowserProvider(walletProvider as Eip1193Provider);
      handlePublishRequirements(provider);
      const result = await updateEntries(
        provider,
        entriesDelta,
        params.curatedListAddress as string
      );
      const tx = result.transaction;
      await tx.wait();

      const txNote = await setEntriesData(
        provider,
        entriesDelta,
        params.curatedListAddress as string
      );
      await txNote.wait();

      toast({
        title: 'List successfully published',
        description: `${result.payloadLength} entries updated`,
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

  const updateInitialPublishedEntries = (entries: ICuratedListEntry[]) => {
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

  const pickNewEntries = (
    currentTableEntries: IEntryEdit[],
    publishedEntries: ICuratedListEntry[]
  ) => {
    return currentTableEntries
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
  };

  const pickDeletedEntries = (
    currentTableEntries: IEntryEdit[],
    publishedEntries: ICuratedListEntry[]
  ) => {
    return publishedEntries.filter(entry => {
      const address = entry.addressOfEntry;
      return !currentTableEntries.some(
        currentEntry => currentEntry.data.addressOfEntry === address
      );
    });
  };

  const pickModifiedEntries = (
    currentTableEntries: IEntryEdit[],
    publishedEntries: ICuratedListEntry[]
  ) => {
    return currentTableEntries.filter(entry => {
      const address = entry.data.addressOfEntry;
      return publishedEntries.some(
        publishedEntry =>
          publishedEntry.addressOfEntry === address &&
          entry.data.curatorNote !== publishedEntry.curatorNote
      );
    });
  };

  const pickDeltaEntries = (
    newEntries: IEntryEdit[],
    modifiedEntries: IEntryEdit[],
    deletedEntries: ICuratedListEntry[]
  ) => {
    return newEntries.concat(modifiedEntries).concat(
      deletedEntries.map(entry => ({
        data: entry,
        publishStatus: 'deleted',
        error: { status: false, message: '' },
      }))
    );
  };

  const renderCuratedList = () => {
    if (isLoadingCuratedList) {
      return <Box>Loading...</Box>;
    } else if (curatedListInfo) {
      return <CuratedListCard asset={curatedListInfo} chainId={urlNetworkId} />;
    } else {
      return <Box>Curated list not found</Box>;
    }
  };

  if (urlNetworkId && !validNetworkIds.includes(urlNetworkId)) {
    return <Error statusCode={404} />;
  }

  if (error) {
    return (
      <Box p="8">
        <Center>
          <Text color={'red'}>Error: {error}</Text>
        </Center>
      </Box>
    );
  }

  if (!isLoadingCuratedList && !isUserConnected) {
    return (
      <Flex
        height="100%"
        w="100%"
        alignContent="center"
        justifyContent="center"
        pt={4}
      >
        <SignInBox boxText={'Sign in to create a new hashlist'} />
      </Flex>
    );
  }

  if (
    !isLoadingCuratedList &&
    connectedNetworkId !== Number(params.networkId)
  ) {
    return (
      <Flex
        height="100%"
        w="100%"
        alignContent="center"
        justifyContent="center"
        pt={4}
      >
        <VStack>
          <Text fontWeight={500} ml={2} color="red.500">
            Wrong network! Please switch.
          </Text>
          <Button
            bg="#2C5765"
            color="white"
            onClick={() => switchNetwork(Number(params.networkId))}
          >
            Switch Network!
          </Button>
        </VStack>
      </Flex>
    );
  }

  if (!isLoadingCuratedList && !isCollectionOwner) {
    return (
      <Box p="8">
        <Center>
          <Text color={'red'}>
            You don't have permission to modify this curated list
          </Text>
        </Center>
      </Box>
    );
  }

  return (
    <>
      <Breadcrumb
        separator="/"
        color={'hashlists.orange'}
        fontFamily={'Tomorrow'}
        fontWeight={600}
      >
        <BreadcrumbItem>
          <BreadcrumbLink href="/">#</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href={`/curated-lists/${params.networkId}`}>
            {`${supportedNetworks[params.networkId].name} Curations`}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink
            href={`/curated-lists/${params.networkId}/${params.curatedListAddress}`}
          >
            {curatedListInfo?.name}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="">Edit</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink href="">Entries</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Flex
        display="flex"
        w={'100%'}
        flexDirection={'row'}
        flexWrap={'wrap'}
        gap={16}
      >
        <Flex flexDir={'column'} w={'100%'} maxWidth="230px" gap={3}>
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
        networkId={urlNetworkId}
      />
    </>
  );
}
