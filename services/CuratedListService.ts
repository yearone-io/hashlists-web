import { ethers } from 'ethers';
import CuratedListABI from '../abis/CuratedListABI.json';
import { getNetwork } from '@/utils/utils';
import { ICuratedListEntry } from '@/types/lsp8Data';

/**
 * Create a new curated list entry
 */
export const getEntries = async (
  chainId: number,
  curatedListAddress: string
): Promise<ICuratedListEntry[]> => {
  const network = getNetwork(chainId);
  const rpcUrl = network.rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcUrl);

  const curatedListcontract = new ethers.Contract(
    curatedListAddress,
    CuratedListABI,
    provider
  );

  const totalSupply = await curatedListcontract.totalSupply();
  const entries: ICuratedListEntry[] = [];

  for (let i = 0; i < totalSupply; i++) {
    const tokenId = await curatedListcontract.tokenAt(i);
    entries.push({ addressOfEntry: tokenId, curatorNote: '' });
  }
  return entries;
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

  curatedListcontract.interface.encodeFunctionData('mint(bytes32)', [
    addressOfEntry,
  ]);

  return await curatedListcontract.mint(addressOfEntry);
};
