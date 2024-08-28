'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Flex } from '@chakra-ui/react';
import { useWeb3Modal, useWeb3ModalAccount } from '@web3modal/ethers/react';
import SignInBox from '@/components/SignInBox';
import { supportedNetworks } from '@/constants/supportedNetworks';

// we arrive here if we don't know user is connected to a valid network
// allows to redirect to their network post sign in or network change

export default function Page() {
  const {
    address,
    chainId: walletNetworkId,
    isConnected,
  } = useWeb3ModalAccount();
  const { open } = useWeb3Modal();

  const router = useRouter();
  useEffect(() => {
    if (address && walletNetworkId && !!supportedNetworks[walletNetworkId]) {
      router.push(`/curated-list/${walletNetworkId}/create`);
    }
    if (address && !walletNetworkId) {
      open({ view: 'Networks' });
    }
  }, [address, walletNetworkId]);

  // create button appears when user is connected to valid network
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
