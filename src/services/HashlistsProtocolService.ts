import { ERC725, ERC725JSONSchema } from '@erc725/erc725.js';
import LSP4DigitalAsset from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';
import lsp4Schema from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';
import { ethers } from 'ethers';
import HashlistsProtocolCollection from '../abis/HashlistsProtocolCollection.json';
import { CreateFormData } from '@/types/create';
import { pintJsonToIpfs } from '@/utils/ipfs';
import supportedNetworks from '@/consts/SupportedNetworks.json';

async function createMetadata(erc725: ERC725, data: CreateFormData) {
  const icons = [];
  if (data.icon && data.iconIpfsHash) {
    icons.push({
      width: data.iconWidth,
      height: data.iconHeight,
      url: `ipfs://${data.iconIpfsHash}`,
    });
  }
  return {
    LSP4Metadata: {
      name: data.title,
      description: data.description,
      links: [
        {
          title: 'Website',
          url: 'https://yearone.io/portfolio/',
        },
      ],
      icons: icons,
      images: [
        {
          width: 1024,
          height: 974,
          url: 'ipfs://QmS3jF9jsoG6gnyJ7wCeJ4bej2aJEnPSv527UV8KxjBDAA',
          verification: {
            method: 'keccak256(bytes)',
            data: '0xdd6b5fb6dc984fda0222fb6f6e96b471c0667b12f03b1e804f7b5e6ab62acdb0',
          },
        },
      ],
      assets: [],
      attributes: [],
    },
  };
}

/**
 * Create a new curated list
 */
export const createNewCuratedList = async (
  provider: ethers.BrowserProvider,
  hashlistsContractAddress: string,
  data: CreateFormData
) => {
  const signer = await provider?.getSigner();
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolCollection,
    signer
  );
  const erc725 = new ERC725(LSP4DigitalAsset, '', '', {});
  const metadata = await createMetadata(erc725, data);
  const lsp8CollectionMetadataIpfsHash = await pintJsonToIpfs(
    JSON.stringify(metadata)
  );
  console.log('✨ Minting new NFT...', lsp8CollectionMetadataIpfsHash);
  const curatedListEncodeMetadata = erc725.encodeData([
    {
      keyName: 'LSP4Metadata',
      value: {
        json: metadata,
        url: `ipfs://${lsp8CollectionMetadataIpfsHash}`,
      },
    },
  ]);

  const tx = await hashlistsContract.mint(
    data.title,
    data.ticker,
    signer,
    curatedListEncodeMetadata.values[0]
  );
  const receipt = await tx.wait();

  const iface = new ethers.Interface(HashlistsProtocolCollection);
  const curatedListCreatedEvent = receipt.logs.find((log: any) => {
    try {
      const parsedLog = iface.parseLog(log);
      return parsedLog?.name === 'CuratedListCreated';
    } catch (error) {
      return false;
    }
  });

  if (curatedListCreatedEvent) {
    console.log(
      '🎉 CuratedListCreated event found in the transaction receipt.'
    );

    const curatedListAddress = curatedListCreatedEvent.args[0];
    console.log('🪙 Curated List Collection deployed to:', curatedListAddress);
    return curatedListAddress;
  }
  return null;
};

export type CuratedListData = {
  readonly address: string;
  readonly name?: string;
  readonly symbol?: string;
  readonly tokenId?: string;
  metadata?: Record<string, any>;
  image?: string;
};

export interface ILSP8Metadata {
  name: string;
  description: string;
  links: { title: string; url: string }[];
  icons: { width: number; height: number; url: string }[];
  images: {
    width: number;
    height: number;
    url: string;
    verification: { method: string; data: string };
  }[];
  assets: any[];
  attributes: any[];
}

export interface ILSP8Asset {
  name: string;
  symbol: string;
  address: string;
  metadata: ILSP8Metadata;
}
// todo do we need to check if interface is supported?
export const getAssetBasicInfo = async (
  chainId: number,
  assetAddress: string
): Promise<any> => {
  // fetch metadata details
  try {
    // find rpcUrl from supportedNetworks with chainId
    const network = supportedNetworks.find(
      (network) => network.chainId === chainId.toString()
    );
    if (!network) {
      throw new Error('Network not supported');
    }
    const rpcUrl = network.rpcUrl;
    const ipfsUrl = network.ipfsGateway;
    let LSP4TokenType: number, name: string, symbol: string, metadata: any; // todo any

    const lspAsset = new ERC725(lsp4Schema, assetAddress, rpcUrl, {
      ipfsGateway: ipfsUrl,
      gas: 20_000_000,
    });
    console.log('fetching metadata');
    const assetFetchedData = await lspAsset.fetchData([
      'LSP4TokenType',
      'LSP4TokenName',
      'LSP4TokenSymbol',
      'LSP4Metadata',
    ]);
    console.log('assetFetchedData', assetFetchedData);
    LSP4TokenType = Number(assetFetchedData[0].value);
    name = String(assetFetchedData[1].value);
    symbol = String(assetFetchedData[2].value);
    metadata = assetFetchedData[3].value as ILSP8Metadata;
    return {
      name: name,
      symbol: symbol,
      address: assetAddress,
      metadata,
    } as ILSP8Asset;
  } catch (error) {
    console.error('error getting metadata', error);
  }
};
