import supportedNetworks from '@/constants/SupportedNetworks.json';

export const creationSteps = [
  { title: 'Set list details', complete: false },
  {
    title: 'Add list items',
    complete: false,
  },
];

export const validNetworkIds = supportedNetworks.map(network =>
  parseInt(network.chainId)
);

export const getNetwork = (chainId: number) => {
  const network = supportedNetworks.find(
    network => network.chainId === chainId.toString()
  );
  if (!network) {
    throw new Error('Network not supported');
  }
  return network;
};

export const formatAddress = (address: string | null) => {
  if (!address) return '0x';
  if (address.length < 10) return address; // '0x' is an address
  return `${address.slice(0, 5)}...${address.slice(-4)}`;
};

export const truncateText = (text: string, maxLength: number) => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength - 3) + '...';
};
