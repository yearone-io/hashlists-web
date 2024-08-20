import { ethers } from 'ethers';
import CuratedListABI from '../abis/CuratedListABI.json';
import { getNetwork } from '@/utils/utils';

/**
 * Create a new curated list entry
 */
export const getEntries = async (
  chainId: number,
  curatedListAddress: string
) => {
  const network = getNetwork(chainId);
  const rpcUrl = network.rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcUrl);

  const curatedListcontract = new ethers.Contract(
    curatedListAddress,
    CuratedListABI,
    provider
  );

  const totalSupply = await curatedListcontract.totalSupply();
  const tokens: string[] = [];

  for (let i = 0; i < totalSupply; i++) {
    const tokenId = await curatedListcontract.tokenAt(i);
    tokens.push(tokenId);
  }
  return tokens;
};

export const createEntry = async (
  addressOfEntry: string,
  curatedListAddress: string,
  provider: ethers.BrowserProvider
) => {
  // TODO validate the URL network ID is the same as the connected chain ID
  // TODO validate the addressOfEntry is a valid byte32
  const signer = await provider?.getSigner();
  if (!signer) {
    throw new Error('Signer could not be obtained from provider.');
  }
  const curatedListcontract = new ethers.Contract(
    curatedListAddress,
    CuratedListABI,
    signer
  );

  return curatedListcontract.mint(addressOfEntry);
};
