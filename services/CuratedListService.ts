import CuratedListABI from '../abis/CuratedListABI.json';
import { getNetwork } from '@/utils/utils';
import { ICuratedListEntry } from '@/types/lsp8Data';
import { ethers, Contract } from 'ethers';
import { addressToBytes32 } from '@/utils/fieldValidations';
import { IEntryEdit } from '@/components/CurationEntries';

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

export const updateEntries = async (
  provider: ethers.BrowserProvider,
  entriesDelta: IEntryEdit[],
  curatedListAddress: string
) => {
  const signer = await provider.getSigner();
  const payloads = [];
  const curatedListContract = new Contract(
    curatedListAddress,
    CuratedListABI,
    signer
  );

  for (const entry of entriesDelta) {
    // 1. create new entries
    if (entry.publishStatus === 'new') {
      payloads.push(
        curatedListContract.interface.encodeFunctionData('mint(bytes32)', [
          addressToBytes32(entry.data.addressOfEntry),
        ])
      );
    } else if (entry.publishStatus === 'deleted') {
      // 2. delete entries
      payloads.push(
        curatedListContract.interface.encodeFunctionData('burn', [
          addressToBytes32(entry.data.addressOfEntry),
          '0x',
        ])
      );
    }
  }
  const transaction = await curatedListContract.batchCalls([...payloads]);

  return {
    transaction,
    payloadLength: payloads.length,
  };
};
