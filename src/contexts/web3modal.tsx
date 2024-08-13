'use client';

import { createWeb3Modal, defaultConfig } from '@web3modal/ethers/react';
import supportedNetworks from '@/consts/SupportedNetworks.json';
import { config } from '@/app/config';

// Wallet Connect: Metadata Setup
const metadata = {
  name: config.metadata.title,
  description: config.metadata.description,
  url: config.metadata.url,
  icons: [config.metadata.icon],
};

// Wallet Connect: Configuration Element
const ethersConfig = defaultConfig({
  metadata,
});

// Wallet Connect: Chain Data
const chains = supportedNetworks.map((network) => ({
  chainId: parseInt(network.chainId, 10),
  name: network.name,
  currency: network.token,
  explorerUrl: network.explorer,
  rpcUrl: network.rpcUrl,
}));

// Wallet Connect: Chain Images
const walletConnectChainImages = {
  42: '/lyx_token_symbol.svg',
  4201: '/lyx_token_symbol.svg',
};

// WalletConnect: Web3 Modal Instance
createWeb3Modal({
  ethersConfig,
  chains,
  projectId: config.walletTools.walletConnectProjectID || '1',
  chainImages: walletConnectChainImages,
  // Hide featured wallets and only show the ones that are installed
  featuredWalletIds: ['NONE'],
  themeMode: 'light',
});

export function AppKit({ children }: any) {
  return children;
}