import { useEthereum } from '@/contexts/EthereumContext';
import { formatAddress } from '@/utils/utils';
import { Button } from '@chakra-ui/react';

/**
 * Provides a button for connecting to and disconnecting from an
 * Ethereum-based blockchain. It leverages the useEthereum hook
 * from the EthereumContext for managing blockchain connections.
 */

const ConnectButton: React.FC = () => {
  const { connect, disconnect, account } = useEthereum();
  const bg = account ? 'hashlists.orange' : 'hashlists.yellow';
  const color = account ? 'hashlists.white' : 'hashlists.grey';
  return (
    <Button
      onClick={account ? disconnect : connect}
      bg={bg}
      color={color}
      borderRadius="10px"
      border="1px solid #053241"
    >
      {account ? formatAddress(account) : 'Sign in'}
    </Button>
  );
};

export default ConnectButton;
