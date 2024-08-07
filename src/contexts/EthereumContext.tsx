import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { ethers } from 'ethers';
import { createWeb3Modal, defaultConfig } from '@web3modal/ethers/react';
import supportedNetworks from '@/consts/SupportedNetworks.json';
import { config } from '@/app/config';

// Wallet Connect: Metadata Setup
const walletConnectMetadata = {
  name: config.metadata.title,
  description: config.metadata.description,
  url: config.metadata.url,
  icons: [config.metadata.icon],
};

// Wallet Connect: Configuration Element
const walletConnectConfig = defaultConfig({
  metadata: walletConnectMetadata,
});

// Wallet Connect: Chain Data
const walletConnectSupportedChains = supportedNetworks.map((network) => ({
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
const walletConnectInstance = createWeb3Modal({
  ethersConfig: walletConnectConfig,
  chains: walletConnectSupportedChains,
  // Adjust project ID, falls back to default ID: 1
  projectId: config.walletTools.walletConnectProjectID || '1',
  chainImages: walletConnectChainImages,
  // Hide featured wallets and only show the ones that are installed
  featuredWalletIds: ['NONE'],
  themeMode: 'light',
});

// Regular Provider Setup
interface EthereumContextType {
  provider: ethers.BrowserProvider | null;
  account: string | null;
  accountData: AccountData;
  updateVerification: (isVerified: boolean) => void;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  isVerified: boolean; // Check if user is signed in
}

// Ethereum Context properties
interface AccountData {
  account: string | null;
  isVerified: boolean;
  chainId: number | undefined;
  isUPExtension: boolean;
}

const defaultValue: EthereumContextType = {
  provider: null,
  account: null,
  accountData: {
    account: null,
    isVerified: false,
    chainId: undefined,
    isUPExtension: false,
  },
  updateVerification: () => {},
  connect: async () => {},
  disconnect: async () => {},
  isVerified: false,
};

// Set up the empty React context
const EthereumContext = createContext<EthereumContextType>(defaultValue);

/**
 * Custom hook to use the Ethereum context across the application.
 *
 * @returns {EthereumContextType} - The provider, account, and connect/disconnect functions.
 */
export function useEthereum() {
  return useContext(EthereumContext);
}

/**
 * Provider component for the Ethereum context, handling account connectivity and
 * maintaining its state during account and chain changes.
 *
 * @param children - components using the Ethereum context.
 */

export function EthereumProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // State for the Ethereum provider and the connected account
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);

  // Manage account address and sign in status
  const [accountData, setAccountData] = useState<AccountData>({
    account: null,
    isVerified: false,
    chainId: undefined,
    isUPExtension: false,
  });

  const updateAccountInfo = useCallback(
    async (newData: AccountData) => {
      setAccountData(newData);
      if (typeof window !== 'undefined') {
        // Save address and SIWE value to local storage
        localStorage.setItem('accountData', JSON.stringify(newData));
      }
    },
    [setAccountData]
  );

  const connectAccount = useCallback(
    (
      provider: ethers.BrowserProvider,
      account: string,
      chainId: number | undefined,
      isUPExtension: boolean
    ) => {
      setProvider(provider);
      updateAccountInfo({
        account: account,
        isVerified: false,
        chainId,
        isUPExtension,
      });
    },
    [updateAccountInfo]
  );

  /**
   * Disconnect by clearing the account
   * from local storage and state
   */
  const disconnect = useCallback(async () => {
    localStorage.removeItem('accountData');
    setAccountData({
      account: null,
      isVerified: false,
      chainId: undefined,
      isUPExtension: false,
    });

    /**
     * If WalletConnect is enabled, also
     * disconnect the external wallet state
     */
    walletConnectInstance.disconnect();
  }, []);

  // Connect to the Ethereum network in the user's extension
  const connect = useCallback(async () => {
    const isConnected = walletConnectInstance.getIsConnected();
    if (isConnected) {
      // There's a previously connected wallet, restore the connection
      const walletProvider = walletConnectInstance.getWalletProvider();
      const walletAddress = walletConnectInstance.getAddress();
      const walletChainId = walletConnectInstance.getChainId();
      // @ts-ignore
      const walletIsUPExtension = !!walletProvider.isUniversalProfileExtension;
      if (!walletProvider || !walletAddress) return;
      const walletConnectProvider = new ethers.BrowserProvider(walletProvider);
      connectAccount(
        walletConnectProvider,
        walletAddress,
        walletChainId,
        walletIsUPExtension
      );
    } else {
      // No connection, open wallet connect window
      await walletConnectInstance.open();
      // Subscribe to provider events, to track the connection
      walletConnectInstance.subscribeProvider(
        ({ provider, address, chainId, isConnected, error }) => {
          if (error) {
            console.log('Wallet Connect Error:', error);
            // Remove locally stored account
            disconnect();
            return;
          }
          // If access was granted
          if (isConnected && provider && address) {
            // @ts-ignore
            const walletIsUPExtension = !!provider.isUniversalProfileExtension;
            const walletConnectProvider = new ethers.BrowserProvider(provider);
            connectAccount(
              walletConnectProvider,
              address,
              chainId,
              walletIsUPExtension
            );
            // Close wallet connect window
            walletConnectInstance.close();
          }
        }
      );
    }
  }, [connectAccount, disconnect]);

  // Initialize the provider and listen for account/chain changes
  useEffect(() => {
    // Load user data from localStorage if available
    const storedAccountData =
      typeof window !== 'undefined'
        ? localStorage.getItem('accountData')
        : null;
    if (storedAccountData) {
      // If previous connection was found, try to re-connect
      connect();
    }

    /*
     * Check if the Universal Profile extension or regular
     * wallet injected the related window object
     */
    const providerObject =
      (accountData.isUPExtension && window.lukso) || window.ethereum;

    // Set global provider
    if (providerObject) {
      // Handle incoming address changes
      providerObject.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnect();
          return;
        }

        const incomingAccount = accounts[0];

        /**
         * If the UP address was initialized already and differs
         * from the incoming address, users will be disconnected,
         * as the UP extension only supports one active account
         * connection at a time.
         */
        if (
          accountData.account !== null &&
          accountData.account !== incomingAccount &&
          accountData.isUPExtension
        ) {
          disconnect();
        } else {
          // Update account data without disconnecting
          updateAccountInfo({
            account: incomingAccount,
            isVerified: false,
            chainId: accountData.chainId,
            isUPExtension: accountData.isUPExtension,
          });
        }
      });

      /**
       * Disconnect the account on network changes, as the
       * UP extension only supports one active account
       * connection at a time.
       */
      providerObject.on('chainChanged', () => {
        if (accountData.isUPExtension) {
          disconnect();
        }
      });

      walletConnectInstance.subscribeProvider(({ isConnected, error }) => {
        if (error || !isConnected) {
          // If the Wallet Connect has been disconnected or changed the network
          disconnect();
        }
        // Hide the default popup during page refresh
        walletConnectInstance.close();
      });
    } else {
      console.log('No wallet extension found');
    }
  }, [
    accountData.account,
    accountData.chainId,
    accountData.isUPExtension,
    connect,
    disconnect,
    updateAccountInfo,
  ]);

  const updateVerification = useCallback(
    (isVerified: boolean) => {
      updateAccountInfo({ ...accountData, isVerified });
    },
    [accountData, updateAccountInfo]
  );

  /*
   * Accessible context properties
   * that only update on changes
   */
  const contextProperties = useMemo(
    () => ({
      provider,
      account: accountData.account,
      accountData,
      updateVerification,
      connect,
      disconnect,
      isVerified: accountData.isVerified,
    }),
    [provider, accountData, updateVerification, connect, disconnect]
  );

  return (
    <EthereumContext.Provider value={contextProperties}>
      {children}
    </EthereumContext.Provider>
  );
}
