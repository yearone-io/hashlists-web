import React, { use, useEffect, useState } from 'react';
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
import { IListEntry } from '@/types/lsp8Data';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { useWeb3ModalProvider } from '@web3modal/ethers/react';

// TODOS:
//  1. Validate that conected wallet is curator
//  2. Write validation for the input field that is a byte32
//  3. Make the other fields useful
//  4. Better UI
//  5. Remove functionality
//  6. Disconnected wallet prevents actions
//  6. Add pagination?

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

  // fetch curated list data
  useEffect(() => {
    const fetchCuratedList = async () => {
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
    };

    fetchCuratedList();
  }, [urlNetworkId, curatedListAddress, toast]);

  // Fetch list entry ids
  useEffect(() => {
    const fetchTokenIds = async () => {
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
    };

    fetchTokenIds();
  }, [urlNetworkId, curatedListAddress, isLoadingCuratedList, toast]);

  const addEntry = async (item: IListEntry) => {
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
      }
      await createEntry(
        item.addressOfEntry,
        curatedListAddress as string,
        provider
      );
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
        entries={entries}
        onAddEntry={addEntry}
        isLoading={isLoadingEntries}
      />
    </Flex>
  );
};

export default EditCuratedList;
