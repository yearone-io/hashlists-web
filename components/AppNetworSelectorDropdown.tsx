'use client';
import React from 'react';
import { supportedNetworks } from '@/constants/supportedNetworks';
import { Flex, Select, Image } from '@chakra-ui/react';

/**
 * Provides a top navigation bar including links to all pages.
 */
const WalletNetworkSelectorButton = ({
  currentNetwork,
  urlTemplate,
}: {
  currentNetwork: number;
  urlTemplate: (networkId: number) => string;
}) => {
  return (
    <Flex gap={2} flexDirection={'row'} alignItems={'center'}>
      <Image
        src={supportedNetworks[currentNetwork].icon}
        alt={supportedNetworks[currentNetwork].icon}
        height={'30px'}
      />
      <Select
        border={'1px solid #053241'}
        variant="outline"
        defaultValue={currentNetwork}
        onChange={event =>
          (window.location.href = urlTemplate(parseInt(event.target.value)))
        }
      >
        {Object.keys(supportedNetworks).map((networkId: string) => {
          const network = supportedNetworks[networkId];
          return (
            <option key={networkId} value={parseInt(networkId)}>
              {network.name}
            </option>
          );
        })}
      </Select>
    </Flex>
  );
};

export default WalletNetworkSelectorButton;
