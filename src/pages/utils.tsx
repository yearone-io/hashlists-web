import supportedNetworks from '@/consts/SupportedNetworks.json';

export const creationSteps = [
  { title: 'Set list details', complete: false },
  {
    title: 'Add list items',
    complete: false,
  },
];

export const validNetworkIds = supportedNetworks.map((network) =>
  parseInt(network.chainId)
);

export const getNetwork = (chainId: number) => {
  const network = supportedNetworks.find(
    (network) => network.chainId === chainId.toString()
  );
  if (!network) {
    throw new Error('Network not supported');
  }
  return network;
};
