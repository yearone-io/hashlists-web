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
  const provider = new ethers.JsonRpcProvider(rpcUrl, chainId, {
    staticNetwork: ethers.Network.from(chainId),
  });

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
  const tokenIds =
    await curatedListContract.batchCalls.staticCall(getIdsPayload);

  // get metadata
  const metadataKey = ethers.keccak256(ethers.toUtf8Bytes('LSP4Metadata'));
  const keys = new Array(tokenIds.length).fill(metadataKey);
  const curatorNotes = await await curatedListContract.getDataBatchForTokenIds(
    tokenIds.map((tokenId: string) => tokenId),
    keys
  );

  const notes = curatorNotes.map((note: string) => {
    try {
      return JSON.parse(ethers.toUtf8String(note));
    } catch (error) {
      return null;
    }
  });

  for (let i = 0; i < getIdsPayload.length; i++) {
    const note = notes[i] ? notes[i].LSP4Metadata.attributes[0].value : '';
    entries.push({ addressOfEntry: tokenIds[i], curatorNote: note });
  }

  return entries;
};

export const setEntriesData = async (
  provider: ethers.BrowserProvider,
  entriesDelta: IEntryEdit[],
  curatedListAddress: string
) => {
  const signer = await provider.getSigner();
  const curatedListContract = new Contract(
    curatedListAddress,
    CuratedListABI,
    signer
  );
  const ids = [];
  const payloadValues = [];
  const metadataKey = ethers.keccak256(ethers.toUtf8Bytes('LSP4Metadata'));

  for (const entry of entriesDelta) {
    // todo for modified, only if the curator note is different
    if (entry.publishStatus === 'new' || entry.publishStatus === 'modified') {
      ids.push(addressToBytes32(entry.data.addressOfEntry));
      payloadValues.push(
        ethers.toUtf8Bytes(
          JSON.stringify({
            LSP4Metadata: {
              attributes: [
                {
                  key: 'curatorNote',
                  value: entry.data.curatorNote,
                },
              ],
            },
          })
        )
      );
    }
  }

  const payloadKeys = new Array(ids.length).fill(metadataKey);

  if (payloadKeys.length === 0) {
    console.log('No entries to update, possible all were deletes');
    return;
  }
  return await curatedListContract.setDataBatchForTokenIds(
    ids,
    payloadKeys,
    payloadValues
  );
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
