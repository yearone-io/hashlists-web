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
    const tokenId = await curatedListcontract.tokenByIndex(i);
    tokens.push(tokenId);
  }
  return tokens;
};
