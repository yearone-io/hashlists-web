import { formatAddress } from '@/utils/utils';
import { Button } from '@chakra-ui/react';
import { useWeb3ModalAccount, useWeb3ModalProvider } from '@web3modal/ethers/react'
import EthereumProvider from '@walletconnect/ethereum-provider'

const ConnectButton: React.FC = () => {
  const { isConnected, address, chainId } = useWeb3ModalAccount()
  const bg = isConnected ? 'hashlists.orange' : 'hashlists.yellow';
  const color = isConnected ? 'hashlists.white' : 'hashlists.grey';
  return (
    <w3m-button />
  );
};

export default ConnectButton;
