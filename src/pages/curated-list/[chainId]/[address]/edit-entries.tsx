import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
  Flex,
  useToast,
} from '@chakra-ui/react';
import { useEthereum } from '@/contexts/EthereumContext';
import { validNetworkIds } from '@/pages/utils';
import Error from 'next/error';

const EditCuratedList: React.FC = () => {
  const { account, provider } = useEthereum();
  const router = useRouter();
  const { chainId, curatedList } = router.query;
  const networkId = parseInt(chainId as string);
  const toast = useToast();

  useEffect(() => {
    const fetchCuratedList = async () => {
      if (provider && chainId && curatedList) {

      }
    };

    fetchCuratedList();
  }, [provider, chainId, curatedList]);


  if (chainId && !validNetworkIds.includes(networkId)) {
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
