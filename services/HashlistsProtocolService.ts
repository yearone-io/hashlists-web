import { ERC725 } from '@erc725/erc725.js';
import LSP4DigitalAsset from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';
import lsp4Schema from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';
import { ethers } from 'ethers';
import HashlistsProtocolABI from '../abis/HashlistsProtocolABI.json';
import { CreateFormData } from '@/types/create';
import { pintJsonToIpfs } from '@/utils/ipfs';
import { ILSP8Asset } from '@/types/lsp8Data';
import { getNetwork } from '@/utils/utils';
import { generateLSP4JSON, Image } from '@lukso/lsp-utils';
import { hashData } from '@erc725/erc725.js/build/main/src/lib/utils';
import { bytes32ToAddress } from '@/utils/fieldValidations';

async function createMetadata(erc725: ERC725, data: CreateFormData) {
  const icons: Image[] = [];
  if (data.icon && data.iconIpfsHash) {
    const iconDataStream = (await data.icon.stream().getReader().read()).value!;
    const iconHash = hashData(iconDataStream, 'keccak256(bytes)');
    icons.push({
      width: data.iconWidth!,
      height: data.iconHeight!,
      url: `ipfs://${data.iconIpfsHash}`,
      verification: {
        method: 'keccak256(bytes)',
        data: iconHash,
      },
    });
  }

  const images: Image[] = [];
  if (data.image && data.imageIpfsHash) {
    const imageDataStream = (await data.image.stream().getReader().read())
      .value!;
    const imageHash = hashData(imageDataStream, 'keccak256(bytes)');
    images.push({
      width: data.imageWidth!,
      height: data.imageHeight!,
      url: `ipfs://${data.imageIpfsHash}`,
      verification: {
        method: 'keccak256(bytes)',
        data: imageHash,
      },
    });
  }
  return generateLSP4JSON(
    data.title,
    data.description,
    [
      {
        title: 'Website',
        url: 'https://yearone.io/portfolio/',
      },
    ],
    [],
    {
      lsp7icons: [],
      lsp8icons: [],
      icons: icons,
    },
    {
      imageFields: [
        {
          images: images,
          lsp8images: [],
          lsp7images: [],
        },
      ],
    },
    {
      assets: [],
      lsp8assets: [],
      lsp7assets: [],
    }
  );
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
  const lsp8CollectionMetadataIpfsHash = await pintJsonToIpfs(metadata);
  console.log('✨ Minting new NFT...', lsp8CollectionMetadataIpfsHash);
  const curatedListEncodeMetadata = erc725.encodeData([
    {
      keyName: 'LSP4Metadata',
      value: {
        json: JSON.parse(metadata),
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
    let name: string, symbol: string, metadata: any, creators: any;

    const lspAsset = new ERC725(lsp4Schema, assetAddress, rpcUrl, {
      ipfsGateway: ipfsUrl,
      gas: 20_000_000,
    });
    const assetFetchedData = await lspAsset.fetchData([
      'LSP4TokenType',
      'LSP4TokenName',
      'LSP4TokenSymbol',
      'LSP4Metadata',
      'LSP4Creators[]',
    ]);
    console.log('assetFetchedData', assetFetchedData);
    name = String(assetFetchedData[1].value);
    symbol = String(assetFetchedData[2].value);
    metadata = assetFetchedData[3].value;
    creators = assetFetchedData[4].value;
    // todo investigate: icons comes back as icon
    if (metadata) {
      metadata.LSP4Metadata.icons = metadata.LSP4Metadata.icon;
    }

    return {
      name: name,
      symbol: symbol,
      address: assetAddress,
      metadata: metadata ? metadata.LSP4Metadata : null,
      creators,
    } as ILSP8Asset;
  } catch (error) {
    console.error('error getting metadata', error);
  }
};


export const getBatchAssetsBasicInfo = async (
  provider: ethers.BrowserProvider,
  chainId: number,
  assetIds: string[]
): Promise<any> => {
  try {
    const network = getNetwork(chainId);
    const hashlistsContractAddress = network.hashlistsProtocolAddress;
    const signer = await provider?.getSigner();
    const hashlistsContract = new ethers.Contract(
      hashlistsContractAddress,
      HashlistsProtocolABI,
      signer
    );
    console.log('assetAddresses', assetIds);  
    
    // https://github.com/lukso-network/LIPs/blob/main/LSPs/LSP-4-DigitalAsset-Metadata.md#lsp4metadata
    // {
    //   "name": "LSP4Metadata",
    //   "key": "0x9afb95cacc9f95858ec44aa8c3b685511002e30ae54415823f406128b85b238e",
    //   "keyType": "Singleton",
    //   "valueType": "bytes",
    //   "valueContent": "VerifiableURI"
    // }
    // const _LSP4_METADATA_KEY = "0x4d45544144415441000000000000000000000000000000000000000000000000";
    const metadata =  ERC725.encodeKeyName('LSP4Metadata');


    const dataKeys = [
      // ethers.keccak256(ethers.toUtf8Bytes('LSP4TokenType')),
      // ethers.keccak256(ethers.toUtf8Bytes('LSP4TokenName')),
      // ethers.keccak256(ethers.toUtf8Bytes('LSP4TokenSymbol')),
      // ethers.keccak256(ethers.toUtf8Bytes('LSP4Metadata')),
      // ethers.keccak256(ethers.toUtf8Bytes('LSP4Creators[]')),
      metadata
    ];

    // const dataKeys = [
    //       [
    //   'LSP4TokenType',
    //   'LSP4TokenName',
    //   'LSP4TokenSymbol',
    //   'LSP4Metadata',
    //   'LSP4Creators[]',
    // ]
    const assets = assetIds
    const keys = new Array(assets.length).fill(  
       [ERC725.encodeKeyName('LSP4TokenType'),
       ERC725.encodeKeyName('LSP4TokenName'),
       ERC725.encodeKeyName('LSP4TokenSymbol'),
       ERC725.encodeKeyName('LSP4TokenSymbol'),
       ERC725.encodeKeyName('LSP4TokenSymbol'),
      // 'LSP4Metadata',
       ERC725.encodeKeyName('LSP4Creators[]')]
    )
    debugger
    // const assetFetchedData = await hashlistsContract.getDataBatchForTokenIds(
    //   [...assetIds],
    //   [...dataKeys]
    // );

    const assetFetchedData = await hashlistsContract.getDataBatchForTokenIds(
      assets,
      keys
    );

    debugger;

  } catch (error) {
    console.error('error getting metadata', error);
  }
}

export const fetchAllMintedCuratedLists = async (chainId: number) => {
  const currentNetwork = getNetwork(chainId);
  const hashlistsContractAddress = currentNetwork.hashlistsProtocolAddress;
  const rpcURLbyChainId = getNetwork(chainId).rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcURLbyChainId);
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
    provider
  );

  const totalSupply = await hashlistsContract.totalSupply();
  const batchStaticCalls = [];
  for (let i = 0; i < totalSupply; i++) {
    batchStaticCalls.push(
      hashlistsContract.interface.encodeFunctionData('tokenAt', [i])
    );
  }
  const mintedAddresses =
    await hashlistsContract.batchCalls.staticCall(batchStaticCalls);
  return mintedAddresses.map((address: string) => bytes32ToAddress(address));
};

export const getIssuedAssetsPerWallet = async (
  chainId: number,
  walletAddress: string
) => {
  const currentNetwork = getNetwork(chainId);
  const hashlistsContractAddress = currentNetwork.hashlistsProtocolAddress;
  const rpcURLbyChainId = getNetwork(chainId).rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcURLbyChainId);
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
    provider
  );

  const tokensIssued = await hashlistsContract.tokenIdsOf(walletAddress);
  // return tokensIssued.map((id: string) => bytes32ToAddress(id));
  return tokensIssued.map((id: string) => id);
};
