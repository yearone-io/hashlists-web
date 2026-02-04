import CuratedListABI from '../abis/CuratedListABI.json';
import { getNetwork } from '@/utils/utils';
import { ICuratedListEntry } from '@/types/lsp8Data';
import { ethers, Contract } from 'ethers';
import { addressToBytes32 } from '@/utils/fieldValidations';
import { IEntryEdit } from '@/components/CurationEntries';
import ERC725 from '@erc725/erc725.js';
import {
  ERC725YDataKeys,
  LSP4DigitalAssetMetadata,
} from '@lukso/lsp-smart-contracts';
import { getRpcProvider, withRpcLimiter } from '@/utils/rpcClient';
import { supportedNetworks } from '@/constants/supportedNetworks';

const assertWritableNetwork = (networkId: number) => {
  if (supportedNetworks[networkId]?.readOnly) {
    throw new Error('This network is configured as read-only');
  }
};

const lsp4MetadataSchema = [
  {
    name: 'LSP4Metadata',
    key: ERC725YDataKeys.LSP4['LSP4Metadata'],
    keyType: 'Singleton',
    valueType: 'bytes',
    valueContent: 'VerifiableURI',
  },
];

export const getEntries = async (
  chainId: number,
  curatedListAddress: string
): Promise<ICuratedListEntry[]> => {
  const network = getNetwork(chainId);
  const provider = getRpcProvider(chainId);

  const curatedListContract = new ethers.Contract(
    curatedListAddress,
    CuratedListABI,
    provider
  );

  const totalSupply = await withRpcLimiter(chainId, () =>
    curatedListContract.totalSupply()
  );
  const getIdsPayload: string[] = [];
  for (let i = 0; i < totalSupply; i++) {
    getIdsPayload.push(
      curatedListContract.interface.encodeFunctionData('tokenAt', [i])
    );
  }
  const tokenIds = await withRpcLimiter(chainId, () =>
    curatedListContract.batchCalls.staticCall(getIdsPayload)
  );
  const tokenIdList = Array.from(tokenIds) as string[];

  // fetch and decode metadata (batched to reduce RPC calls)
  const myErc725 = new ERC725(lsp4MetadataSchema, curatedListAddress, provider);
  const dataKeys = tokenIdList.map(
    () => ERC725YDataKeys.LSP4['LSP4Metadata'] as `0x${string}`
  );
  const dataValues = await withRpcLimiter(chainId, () =>
    curatedListContract.getDataBatchForTokenIds(tokenIdList, dataKeys)
  );
  const entries: ICuratedListEntry[] = dataValues.map((data: string, i: number) => {
    const result = myErc725.decodeData({
      // @ts-ignore
      keyName: 'LSP4Metadata',
      value: data,
    });
    const entryMetadata = JSON.parse(
      result?.value?.url
        ? result?.value?.url?.replace(
            'data:application/json;charset=UTF-8,',
            ''
          )
        : '{}'
    );
    const note = entryMetadata?.LSP4Metadata?.attributes[0]?.value;
    return { addressOfEntry: tokenIdList[i], curatorNote: note };
  });

  return entries;
};

export const setEntriesData = async (
  provider: ethers.BrowserProvider,
  entriesDelta: IEntryEdit[],
  curatedListAddress: string,
  curatedListMetadata: LSP4DigitalAssetMetadata
) => {
  const network = await provider.getNetwork();
  assertWritableNetwork(Number(network.chainId));
  const signer = await provider.getSigner();
  const curatedListContract = new Contract(
    curatedListAddress,
    CuratedListABI,
    signer
  );
  const myErc725 = new ERC725(lsp4MetadataSchema);
  const tokenIds: string[] = [];
  const dataKeys = [];
  const dataValues = [];
  for (const entry of entriesDelta) {
    // todo for modified, only if the curator note is different
    if (entry.publishStatus === 'new' || entry.publishStatus === 'modified') {
      tokenIds.push(addressToBytes32(entry.data.addressOfEntry));
      dataKeys.push(ERC725YDataKeys.LSP4['LSP4Metadata']);
      const metadata = {
        LSP4Metadata: {
          attributes: [
            {
              key: 'Curator Note',
              value: entry.data.curatorNote,
            },
            {
              key: 'Curated Address:',
              value: entry.data.addressOfEntry,
            },
          ],
          images: curatedListMetadata.images,
        },
      };
      const encodedData = myErc725.encodeData([
        {
          keyName: 'LSP4Metadata',
          value: {
            json: metadata,
            url: `data:application/json;charset=UTF-8,${Buffer.from(JSON.stringify(metadata)).toString('utf8')}`,
          },
        },
      ]);
      dataValues.push(encodedData.values[0]);
    }
  }

  if (dataValues.length === 0) {
    console.log('No entries to update, possible all were deletes');
    return;
  }
  return await curatedListContract.setDataBatchForTokenIds(
    tokenIds,
    dataKeys,
    dataValues
  );
};

export const updateEntries = async (
  provider: ethers.BrowserProvider,
  entriesDelta: IEntryEdit[],
  curatedListAddress: string
) => {
  const network = await provider.getNetwork();
  assertWritableNetwork(Number(network.chainId));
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
  if (payloads.length === 0) {
    console.log('No entries to update, possible all were modifies');
    return;
  }
  const transaction = await curatedListContract.batchCalls([...payloads]);
  return {
    transaction,
    payloadLength: payloads.length,
  };
};
