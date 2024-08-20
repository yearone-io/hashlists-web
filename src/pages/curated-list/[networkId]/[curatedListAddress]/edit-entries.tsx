import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Box, Flex, Heading, useToast } from '@chakra-ui/react';
import Error from 'next/error';
import { getAssetBasicInfo } from '@/services/HashlistsProtocolService';
import { createEntry, getEntries } from '@/services/CuratedListService';
import FormStepper from '@/components/FormStepper';
import CuratedListCard from '@/components/CuratedListCard';
import { ILSP8Asset } from '@/types/lsp8Data';
import { creationSteps, validNetworkIds } from '@/utils/utils';
import MetaTable from '@/components/MetaTable';
import { IListEntry } from '@/types/curatedList';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { useWeb3ModalProvider } from '@web3modal/ethers/react';

// VALIDATE CREATOR

const EditCuratedList: React.FC = () => {
  const router = useRouter();
  const { walletProvider } = useWeb3ModalProvider();
  const { networkId, curatedListAddress } = router.query;
  const [isLoadingCuratedList, setIsLoadingCuratedList] =
    useState<boolean>(true);
  const [isLoadingEntries, setIsLoadingEntries] = useState<boolean>(true);
  const [asset, setAsset] = useState<ILSP8Asset | null>(null);
  const [entries, setEntries] = useState<IListEntry[]>([]);
  const urlNetworkId = parseInt(networkId as string);
  const toast = useToast();

  const fetchCuratedList = useCallback(async () => {
    setIsLoadingCuratedList(true);
    if (urlNetworkId && curatedListAddress) {
      try {
        const curatedListData = await getAssetBasicInfo(
          urlNetworkId,
          curatedListAddress as string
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
  }, [urlNetworkId, curatedListAddress, toast]);

  // Fetch curated list data
  useEffect(() => {
    fetchCuratedList();
  }, [fetchCuratedList]);

  // Fetch list entry ids
  const fetchTokenIds = useCallback(async () => {
    setIsLoadingEntries(true);
    if (curatedListAddress && !isLoadingCuratedList) {
      try {
        const entries = await getEntries(
          urlNetworkId,
          curatedListAddress as string
        );
        const formattedEntries = entries.map((entry: string) => {
          return { addressOfEntry: entry };
        });

        setEntries(formattedEntries);
        setIsLoadingEntries(false);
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
  }, [curatedListAddress, isLoadingCuratedList, urlNetworkId, toast]);

  useEffect(() => {
    fetchTokenIds();
  }, [fetchTokenIds]);

  const addEntry = async (item: IListEntry) => {
    // TODO write validation
    try {
      const provider = new BrowserProvider(walletProvider as Eip1193Provider);
      if (!provider) {
        toast({
          title: 'Provider error',
          description: 'No provider available',
          status: 'error',
          duration: 9000,
          isClosable: true,
        });
        return;
      }
      const entry = await createEntry(
        item.addressOfEntry,
        curatedListAddress,
        provider
      );
      await entry.wait();
      await fetchTokenIds();
      toast({
        title: 'Entry created',
        description: 'Entry created successfully',
        status: 'success',
        duration: 9000,
        isClosable: true,
      });
    } catch (error: any) {
      console.error('Error creating entry', error);
      toast({
        title: 'Error creating entry',
        description: error.message,
        status: 'error',
        duration: 9000,
        isClosable: true,
      });
    }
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
      <Flex gap={90}>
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
        entries={entries}
        onAddEntry={addEntry}
        isLoading={isLoadingEntries}
      />
    </Flex>
  );
};

export default EditCuratedList;
