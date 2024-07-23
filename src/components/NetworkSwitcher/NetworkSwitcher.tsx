import React from 'react';

import { useNetwork } from '@/contexts/NetworkContext';
import supportedNetworks from '@/consts/SupportedNetworks.json';
import { Select } from '@chakra-ui/react';

/**
 * Allows users to switch between different Ethereum networks.
 * The component uses the useNetwork hook for network state and
 * switchNetwork function.
 */
const NetworkSwitcher: React.FC = () => {
  const { switchNetwork, selectedNetwork, setSelectedNetwork } = useNetwork();

  // Changes the network if selection is triggered
  const handleNetworkChange = async (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedNetworkName = event.target.value;
    const selectedNetwork = supportedNetworks.find(
      (net) => net.name === selectedNetworkName
    );
    if (selectedNetwork) {
      await switchNetwork(selectedNetwork.chainId);
      setSelectedNetwork(selectedNetwork.name);
    }
    
  };

  return (
    <Select
      name="network"
      value={selectedNetwork}
      onChange={handleNetworkChange}
    >
      {supportedNetworks.map((net) => (
        <option key={net.chainId} value={net.name}>
          {net.name}
        </option> // Renders supported networks defined within SupportedNetworks.json
      ))}
    </Select>
  );
};

export default NetworkSwitcher;
