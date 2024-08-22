import { ERC725 } from '@erc725/erc725.js';
import LSP4DigitalAsset from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';
import lsp4Schema from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';
import { ethers } from 'ethers';
import HashlistsProtocolABI from '../abis/HashlistsProtocolABI.json';
import { CreateFormData } from '@/types/create';
import { pintJsonToIpfs } from '@/utils/ipfs';
import { ILSP8Asset } from '@/types/lsp8Data';
import { getNetwork } from '@/utils/utils';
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
): Promise<string | null> => {
  const signer = await provider?.getSigner();
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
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

  const iface = new ethers.Interface(HashlistsProtocolABI);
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

// todo do we need to check if interface is supported?
export const getAssetBasicInfo = async (
  chainId: number,
  assetAddress: string
): Promise<any> => {
  try {
    const network = getNetwork(chainId);
    const rpcUrl = network.rpcUrl;
    const ipfsUrl = network.ipfsGateway;
    let LSP4TokenType: number,
      name: string,
      symbol: string,
      metadata: any,
      creators: any;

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
      'LSP4Creators[]',
    ]);
    console.log('assetFetchedData', assetFetchedData);
    LSP4TokenType = Number(assetFetchedData[0].value);
    name = String(assetFetchedData[1].value);
    symbol = String(assetFetchedData[2].value);
    metadata = assetFetchedData[3].value;
    creators = assetFetchedData[4].value;
    return {
      name: name,
      symbol: symbol,
      address: assetAddress,
      metadata: metadata.LSP4Metadata,
      creators,
    } as ILSP8Asset;
  } catch (error) {
    console.error('error getting metadata', error);
  }
};

export const fetchAllMintedCuratedLists = async (chainId: number) => {
  const hashlistsContractAddress = '0xb44023eE255D0a924d147bbb99a7dE195a081fFD'; // Replace with the actual contract address
  const rpcURLbyChainId = getNetwork(chainId).rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcURLbyChainId); // Replace with your RPC URL
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
    provider
  );

  const totalSupply = await hashlistsContract.totalSupply();
  const mintedAddresses: string[] = []; // Explicitly typing the array as string[]

  for (let i = 0; i < totalSupply; i++) {
    const tokenId: ethers.BytesLike = await hashlistsContract.tokenAt(i); // Explicitly type the tokenId as BytesLike
    const tokenHex: string = ethers.hexlify(tokenId); // Convert tokenId to hex string and ensure it's treated as string
    const tokenAddress: string = ethers.getAddress('0x' + tokenHex.slice(-40)); // Extract the last 40 characters and add '0x' prefix
    console.log('Token Address:', tokenAddress);
    mintedAddresses.push(tokenAddress);
  }

  return mintedAddresses;
};
