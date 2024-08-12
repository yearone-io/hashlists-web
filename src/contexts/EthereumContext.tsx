import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import Onboard, { OnboardAPI } from '@web3-onboard/core';
import { ethers } from 'ethers';
import { web3OnboardConfig } from '@/consts/onboardConfig';
import supportedNetworks from '@/consts/SupportedNetworks.json';

const getDefaultProvider = () => {
  if (typeof window !== 'undefined') {
    if (window.lukso) {
      return new ethers.BrowserProvider(window.lukso);
    } else if (window.ethereum) {
      return new ethers.BrowserProvider(window.ethereum);
    }
  }
  return null;
};

const web3OnboardComponent: OnboardAPI = Onboard(
  web3OnboardConfig
);

// Regular Provider Setup
interface EthereumContextType {
  provider: ethers.BrowserProvider | null;
  account: string | null;
  updateVerification: (isVerified: boolean) => void;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  isVerified: boolean; // Check if user is signed in
}

// Ethereum Context properties
interface AccountData {
  account: string | null;
  isVerified: boolean;
}

const defaultValue: EthereumContextType = {
  provider: null,
  account: null,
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
  const [address, setAddress] = useState<string>('');
  const [accountData, setAccountData] = useState<AccountData>({
    account: null,
    isVerified: false,
  });

  const getLastConnectedWalletLabel = (): string | undefined => {
    try {
      return window?.localStorage?.getItem('lastConnectedWalletLabel') || undefined;
    } catch {
      return undefined;
    }
  }

  const setLastConnectedWalletLabel = (wallet: string | undefined) => {
    try {
      if (wallet) {
        window?.localStorage?.setItem('lastConnectedWalletLabel', wallet);
      } else {
        window?.localStorage?.removeItem('lastConnectedWalletLabel');
      }
    } catch {
      // silently ignore
    }
  }

  const clearWalletConnectStorage = () => {
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('wc@2:')) {
          toRemove.push(key);
        }
      }
      for (const key of toRemove) {
        localStorage.removeItem(key);
      }
    } catch {
      // ignored
    }
  }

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

  const tryToAutoReconnect = useCallback(async () => {
    // Skip if already connected
    if (isConnected()) {
      console.log('tryToAutoReconnect: Already connected');
      return;
    }

    // Must have last selected wallet set
    console.log('tryToAutoReconnect: onboard state',  web3OnboardComponent.state.get());
    await connect();
    return;
    /*
    const lastSelectedWalletLabel = getLastConnectedWalletLabel();
    if (!lastSelectedWalletLabel) {
      console.log('tryToAutoReconnect: No lastSelectedWallet');
      return;
    }

    // Attempt to connect
    try {
      console.log('tryToAutoReconnect: Attempting to reconnect');
      // For Universal Profiles; get Provider  
      const wallets = await web3OnboardComponent.connectWallet({
        autoSelect: { label: lastSelectedWalletLabel, disableModals: true },
      });
      if (wallets.length > 0) {
        const ethersProvider = new ethers.BrowserProvider(wallets[0].provider);
        setProvider(ethersProvider);
        setAddress(wallets[0].accounts[0].address);
      }
    } catch (err) {
      // We clear last connected wallet here so that attempting to reconnect opens the modal
      // rather than trying to reconnect to previous wallet that just failed/was rejected.
      setLastConnectedWalletLabel(undefined);
      // Rethrow so called knows connection failed
      throw err;
    }
      */
  }, []);

  // Initialize the provider and listen for account/chain changes
  useEffect(() => {
    tryToAutoReconnect().then(() => {

    });
  }, []);

  const connectAccount = useCallback(
    (provider: ethers.BrowserProvider, account: string) => {
      setProvider(provider);
      updateAccountInfo({
        account: account,
        isVerified: false,
      });
    },
    [updateAccountInfo]
  );

  /**
   * Disconnect by clearing the account
   * from local storage and state
   */
  const disconnect = useCallback(async () => {
    // Disconnect Wallet
    if (web3OnboardComponent) {
      const wallets = web3OnboardComponent.state.get().wallets;
      if (wallets.length) {
        await web3OnboardComponent.disconnectWallet({ label: wallets[0].label });
      }
    }

    // Clear last wallet
    setLastConnectedWalletLabel(undefined);
    setAddress('');
    setProvider(getDefaultProvider());

    // Clear wallet connect storage or else it will try to reconnect to same session
    clearWalletConnectStorage();
  }, []);

  const askUserForChainChange = async (chainId: string) => {
    const chain = supportedNetworks.find(
      (net) => net.chainId === chainId
    );
    if (!chain) {
      console.error(`askUserForChainChange: Couldn't find chain by id ${chainId}`);
      throw new Error(`Couldn't find chain by id ${chainId}`);
    }

    // Onboard must already be connected
    if (!isConnected()) {
      console.error('askUserForChainChange: Not connected');
      throw new Error(`Wallet must be connected before switching chains`);
    }

    // Change chain
    const success = await web3OnboardComponent.setChain({ chainId: '0x' + BigInt(chainId).toString(16) });
    if (!success) {
      console.error('askUserForChainChange: Failed to switch chain');
      throw new Error(`Failed to switch chain`);
    }
  }

  // Connect to the Ethereum network in the user's extension
  const connect = useCallback(async () => {
    const wallets = await web3OnboardComponent.connectWallet();
    if (!wallets.length) {
      console.error('connect: No wallet connected');
      throw new Error('No wallet connected');
    }
    const wallet = wallets[0];
    if (!wallet.accounts.length) {
      console.error('connect: No account connected');
      throw new Error('No account connected');
    }
    if (!wallet.provider) {
      console.error('connect: No provider for wallet');
      throw new Error('No provider for wallet');
    }
    const onboardProvider = new ethers.BrowserProvider(
      wallets[0].provider
    );
    setLastConnectedWalletLabel(wallet.label);
    setAddress(wallet.accounts[0].address);
    setProvider(onboardProvider);
  }, [connectAccount, disconnect]);

  const isConnected = (): boolean  => {
    if (!web3OnboardComponent) {
      return false;
    }

    const wallets = web3OnboardComponent.state.get().wallets;
    return (
      wallets.length > 0 &&
      wallets[0].accounts.length > 0 &&
      wallets[0].chains.length > 0 &&
      !!wallets[0].provider
    );
  }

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
      account: address,
      updateVerification,
      connect,
      disconnect,
      isVerified: accountData.isVerified,
    }),
    [
      provider,
      accountData.account,
      updateVerification,
      connect,
      disconnect,
      accountData.isVerified,
    ]
  );

  return (
    <EthereumContext.Provider value={contextProperties}>
      {children}
    </EthereumContext.Provider>
  );
}
