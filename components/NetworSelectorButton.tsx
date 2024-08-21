'use client';
import React from 'react';
import { useWeb3ModalAccount } from '@web3modal/ethers/react';

/**
 * Provides a top navigation bar including links to all pages.
 */
const NetworkSelectorButton = () => {
  const { chainId } = useWeb3ModalAccount();
  return chainId ? <w3m-network-button /> : null;
};

export default NetworkSelectorButton;
