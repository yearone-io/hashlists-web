import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Flex, useToast } from '@chakra-ui/react';
import { validNetworkIds } from '@/pages/utils';
import Error from 'next/error';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { useWeb3ModalProvider } from '@web3modal/ethers/react';
import { getAssetBasicInfo } from '@/services/HashlistProtocolService';

const EditCuratedList: React.FC = () => {
  const { walletProvider } = useWeb3ModalProvider();
  const provider = new BrowserProvider(walletProvider as Eip1193Provider);
  const router = useRouter();
  const { networkId, curatedList } = router.query;
  const urlNetworkId = parseInt(networkId as string);
  const toast = useToast();

  // todo:
  // validate url network id is supported
  // validate url network id is the same as the connected wallet
  // validate the connected wallet is the owner for the curated list
  

  useEffect(() => {
    const fetchCuratedList = async () => {
      if (provider && urlNetworkId && curatedList) {
        const curatedListData = await getAssetBasicInfo(
          provider,
          curatedList as string
        );
        console.log('curatedListData', curatedListData);
      }
    };

    fetchCuratedList();
  }, [provider, urlNetworkId, curatedList]);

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
