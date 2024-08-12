// components/WalletProvider.tsx
import React, { createContext, useEffect, useState } from 'react';
import Onboard, { OnboardAPI } from '@web3-onboard/core';
import { ethers } from 'ethers';
import { web3OnboardConfig } from '@/consts/onboardConfig';

const web3OnboardComponent: OnboardAPI = Onboard(
  web3OnboardConfig
);

export const WalletContext = createContext(null);

const WalletProvider = ({ children }: { children: any }) => {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [address, setAddress] = useState('');

  useEffect(() => {
    const previouslyConnectedWallets = localStorage.getItem('connectedWallets');
    if (previouslyConnectedWallets) {
        web3OnboardComponent.connectWallet({ autoSelect: { label: previouslyConnectedWallets, disableModals: true } }).then(wallets => {
        if (wallets.length > 0) {
          const ethersProvider = new ethers.BrowserProvider(wallets[0].provider);
          setProvider(ethersProvider);
          setAddress(wallets[0].accounts[0].address);
        }
      });
    }
  }, []);

  const connect = async () => {
    const wallets = await web3OnboardComponent.connectWallet();
    if (wallets.length > 0) {
      const ethersProvider = new ethers.BrowserProvider(wallets[0].provider);
      setProvider(ethersProvider);
      setAddress(wallets[0].accounts[0].address);
      localStorage.setItem('connectedWallets', wallets[0].label);
    }
  };

  const disconnect = async () => {
    await web3OnboardComponent.disconnectWallet({ label: address });
    setProvider(null);
    setAddress('');
    localStorage.removeItem('connectedWallets');
  };

  return (
    <WalletContext.Provider value={{ provider, address, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
};

export default WalletProvider;
