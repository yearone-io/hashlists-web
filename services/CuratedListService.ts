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

  // todo: getDataBatchForTokenIds(tokenIds, ...) in order to get the curator notes
  //const metadataKey = ethers.keccak256(ethers.toUtf8Bytes('LSP4Metadata'));

  // const a = await curatedListContract.getDataBatchForTokenIds(
  //   getIdsPayload,
  //   curatedListContract.interface.encodeFunctionData(
  //     'LSP4Metadata',

  //   )
  // )
  ///////
  // const payloads =[]
  // for (const entry of getIdsPayload) {
  //  payloads.push(
  //       curatedListContract.interface.encodeFunctionData('LSP4Metadata', [
  //         addressToBytes32(entry)
  //       ])
  //     )
  // }
  // debugger
  // const resultb = await await curatedListContract.getDataBatchForTokenIds(
  //   getIdsPayload,
  //   payloads
  // )
  // debugger

  for (let i = 0; i < getIdsPayload.length; i++) {
    entries.push({ addressOfEntry: result[i], curatorNote: '' });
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
  const metadataKey = ethers.keccak256(ethers.toUtf8Bytes('LSP4Metadata'));
  const value = ethers.toUtf8Bytes(
    JSON.stringify({
      LSP4Metadata: {
        attributes: [{ trait_type: 'Curator Note', value: 'bla bla bla' }],
      },
    })
  );

  for (const entry of entriesDelta) {
    // todo for modified, only if the curator note is different
    if (entry.publishStatus === 'new' || entry.publishStatus === 'modified') {
      debugger;
      ids.push(addressToBytes32(entry.data.addressOfEntry));
    }
  }

  const payloadValues = new Array(ids.length).fill(value);
  const payloadKeys = new Array(ids.length).fill(metadataKey);
  debugger;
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

// get
// const metadataKey = ethers.keccak256(ethers.toUtf8Bytes('LSP4Metadata'));
// const storedMetadata = await token.getData(metadataKey);
// const retrievedJsonMetadata = JSON.parse(ethers.toUtf8String(storedMetadata));

// set
// const tokenId = '0x1234...'; // your token ID in bytes32 format
// const metadataKey = ethers.keccak256(ethers.toUtf8Bytes('LSP4Metadata'));
// const metadataValue = ethers.toUtf8Bytes(JSON.stringify({
//     // Your token-specific metadata here
// }));

// await token.setDataForTokenId(tokenId, metadataKey, metadataValue);

// // Retrieving token-specific metadata
// const storedMetadata = await token.getDataForTokenId(tokenId, metadataKey);
// const retrievedJsonMetadata = JSON.parse(ethers.toUtf8String(storedMetadata));

// const attributesJson = {
//   LSP4Metadata: {
//     attributes: [
//       // {
//       //     key: 'Artist',
//       //     value: 'Jane Doe',
//       //     type: "string"
//       // },
//       { trait_type: 'Curator Note', value: 'Bla bla bla' },
//     ],
//   },
// };
