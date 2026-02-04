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
  advanced?: boolean;
  readOnly?: boolean;
}

export const supportedNetworks: { [key: string]: ChainInfo } = {
  '42': {
    name: 'LUKSO',
    chainId: '42',
    rpcUrl: 'https://rpc.mainnet.lukso.network',
    ipfsGateway: 'https://api.universalprofile.cloud/ipfs',
    explorer: 'https://explorer.execution.mainnet.lukso.network/',
    token: 'LYX',
    hashlistsProtocolAddress: '0xcD24F4b22729f3d531853255e1F31D87E42dD219',
    hasUPSupport: true,
    icon: '/lyx_icon_mainnet.svg',
    advanced: false,
    readOnly: false,
  },
  '4201': {
    name: 'LUKSO Testnet',
    chainId: '4201',
    rpcUrl: 'https://rpc.testnet.lukso.network',
    ipfsGateway: 'https://api.universalprofile.cloud/ipfs',
    explorer: 'https://explorer.execution.testnet.lukso.network/',
    token: 'LYXt',
    hashlistsProtocolAddress: '0xd5127cBcb66cCb18ff02d85FB461E4c284319023',
    hasUPSupport: true,
    icon: '/lyx_icon_testnet.svg',
    advanced: false,
    readOnly: false,
  },
  '42161': {
    name: 'Arbitrum',
    chainId: '42161',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    ipfsGateway: 'https://ipfs.io/ipfs',
    explorer: 'https://arbiscan.io/',
    token: 'ETH',
    hashlistsProtocolAddress: '0x44A1693E97c9D23E06d9409E7F8f6a81F4884Cde',
    hasUPSupport: false,
    icon: '/arbitrum_icon.svg',
    advanced: true,
    readOnly: true,
  },
  '421614': {
    name: 'Arbitrum Sepolia',
    chainId: '421614',
    rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc',
    ipfsGateway: 'https://ipfs.io/ipfs',
    explorer: 'https://sepolia.arbiscan.io/',
    token: 'ETH',
    hashlistsProtocolAddress: '0x85De148cc00B390076Aa5701af17f16945055E44',
    hasUPSupport: false,
    icon: '/arbitrum_icon_testnet.svg',
    advanced: true,
    readOnly: true,
  },
};
