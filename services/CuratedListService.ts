import { ethers } from 'ethers';
import CuratedListABI from '../abis/CuratedListABI.json';
import { getNetwork } from '@/utils/utils';
import { ICuratedListEntry } from '@/types/lsp8Data';

export const getEntries = async (
  chainId: number,
  curatedListAddress: string
): Promise<ICuratedListEntry[]> => {
  const network = getNetwork(chainId);
  const rpcUrl = network.rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcUrl);

  const curatedListContract = new ethers.Contract(
    curatedListAddress,
    CuratedListABI,
    provider
  );

  const totalSupply = await curatedListContract.totalSupply();
  const entries: ICuratedListEntry[] = [];
  const getIdsPayload = [];
  for (let i = 0; i < totalSupply; i++) {
    getIdsPayload.push(
      curatedListContract.interface.encodeFunctionData('tokenAt', [i])
    );
  }
  const result = await curatedListContract.batchCalls.staticCall(getIdsPayload);
  for (let i = 0; i < getIdsPayload.length; i++) {
    entries.push({ addressOfEntry: result[i], curatorNote: '' });
  }
  // todo: getDataBatchForTokenIds(tokenIds, ...) in order to get the curator notes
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
  const curatedListContract = new ethers.Contract(
    curatedListAddress,
    CuratedListABI,
    signer
  );

  curatedListContract.interface.encodeFunctionData('mint(bytes32)', [
    addressOfEntry,
  ]);

  return await curatedListContract.mint(addressOfEntry);
};
