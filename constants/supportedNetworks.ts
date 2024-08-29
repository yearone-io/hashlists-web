interface ChainInfo {
  name: string;
  chainId: string;
  rpcUrl: string;
  ipfsGateway: string;
  explorer: string;
  token: string;
  hashlistsProtocolAddress: string;
  hasUPSupport: boolean;
  icon: string;
}

export const supportedNetworks: { [key: string]: ChainInfo } = {
  '42': {
    name: 'LUKSO',
    chainId: '42',
    rpcUrl: 'https://42.rpc.thirdweb.com',
    ipfsGateway: 'https://api.universalprofile.cloud/ipfs',
    explorer: 'https://explorer.execution.mainnet.lukso.network/',
    token: 'LYX',
    hashlistsProtocolAddress: '0x',
    hasUPSupport: true,
    icon: '/lyx_icon_mainnet.svg',
  },
  '4201': {
    name: 'LUKSO Testnet',
    chainId: '4201',
    rpcUrl: 'https://4201.rpc.thirdweb.com',
    ipfsGateway: 'https://api.universalprofile.cloud/ipfs',
    explorer: 'https://explorer.execution.testnet.lukso.network/',
    token: 'LYXt',
    hashlistsProtocolAddress: '0xD04269d434c11e80b3fa1EdcA08119ed0c8913a2',
    hasUPSupport: true,
    icon: '/lyx_icon_testnet.svg',
  },
  '42161': {
    name: 'Arbitrum',
    chainId: '42161',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    ipfsGateway: 'https://ipfs.io/ipfs',
    explorer: 'https://arbiscan.io/',
    token: 'ETH',
    hashlistsProtocolAddress: '0x',
    hasUPSupport: false,
    icon: '/arbitrum_icon.svg',
  },
  '421614': {
    name: 'Arbitrum Sepolia',
    chainId: '421614',
    rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc',
    ipfsGateway: 'https://ipfs.io/ipfs',
    explorer: 'https://sepolia.arbiscan.io/',
    token: 'ETH',
    hashlistsProtocolAddress: '0xb998755EbEd0C9dFC22e698d9786C47023C804e4',
    hasUPSupport: false,
    icon: '/arbitrum_icon_testnet.svg',
  },
};
