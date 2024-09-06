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
    hashlistsProtocolAddress: '0xC7F8c28e371aF6272f0dde089b69A9D833095Ea9',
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
    hashlistsProtocolAddress: '0x483ED6FD88F0A4971D602aDCF7a81858ab3F7cE1',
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
    hashlistsProtocolAddress: '0x26281d6CA1623e2861764AB77692F59684a76e7E',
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
    hashlistsProtocolAddress: '0x2e79894E7905BeE5CC348A346AAD83bB56daABfE',
    hasUPSupport: false,
    icon: '/arbitrum_icon_testnet.svg',
  },
};
