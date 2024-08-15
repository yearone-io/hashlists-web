import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Flex, useToast } from '@chakra-ui/react';
import { validNetworkIds } from '@/pages/utils';
import Error from 'next/error';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { useWeb3ModalProvider } from '@web3modal/ethers/react';
import { getAssetBasicInfo } from '@/services/HashlistsProtocolService';

const EditCuratedList: React.FC = () => {
  const { walletProvider } = useWeb3ModalProvider();
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const router = useRouter();
  const { networkId, curatedListAddress } = router.query;
  const urlNetworkId = parseInt(networkId as string);
  const toast = useToast();

  useEffect(() => {
    if (walletProvider) {
      try {
        const newProvider = new BrowserProvider(
          walletProvider as Eip1193Provider
        );
        setProvider(newProvider);
      } catch (error) {
        console.error('Error creating provider', error);
        toast({
          title: 'Error creating provider',
          description: error.message,
          status: 'error',
          duration: 9000,
          isClosable: true,
        });
      }
    }
  }, [walletProvider, toast]);

  useEffect(() => {
    const fetchCuratedList = async () => {
      if (provider && urlNetworkId && curatedListAddress) {
        try {
          console.log('fetchCuratedList 2');
          const curatedListData = await getAssetBasicInfo(
            provider,
            curatedListAddress as string
          );
          console.log('curatedListData', curatedListData);
        } catch (error) {
          console.error('Error fetching curated list', error);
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
  }, [provider, urlNetworkId, curatedListAddress, toast]);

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
      bla
    </Flex>
  );
};

export default EditCuratedList;
