/**
 * Metadata of the application
 */
export const config = {
  metadata: {
    title: 'Hashlists',
    description: 'Hashlists',
    url: 'https://hashlists.com/', /// todo
    icon: '/logo.svg',
  },
  extension: {
    name: 'Universal Profiles',
    url: 'https://chrome.google.com/webstore/detail/universal-profiles/abpickdkkbnbcoepogfhkhennhfhehfn?hl=en',
  },
  walletTools: {
    // Exchange this value with your own project ID
    walletConnectProjectID: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID,
  },
};

export const chainImages = {
  42: '/lyx_icon_mainnet.svg',
  4201: '/lyx_icon_testnet.svg',
  421614: '/arbitrum_icon_testnet.svg',
  42161: '/arbitrum_icon.svg',
};
