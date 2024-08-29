'use client';
import React from 'react';
import { useWeb3Modal, useWeb3ModalAccount } from '@web3modal/ethers/react';
import { supportedNetworks } from '@/constants/supportedNetworks';
import { Image, Button } from '@chakra-ui/react';

/**
 * Provides a top navigation bar including links to all pages.
 */
const NetworkSelectorButton = () => {
  const { open } = useWeb3Modal();
  const { chainId } = useWeb3ModalAccount();

  return chainId && supportedNetworks[chainId] ? (
    <Button
      style={{
        fontFamily: 'Montserrat',
        fontWeight: 600,
        background: 'transparent',
      }}
      onClick={() => open({ view: 'Networks' })}
      width={'min-content'}
      paddingX={'0'}
    >
      <Image
        height={'30px'}
        src={supportedNetworks[chainId].icon}
        alt={supportedNetworks[chainId].name}
      />
    </Button>
  ) : null;
};

export default NetworkSelectorButton;
