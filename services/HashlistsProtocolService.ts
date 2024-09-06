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
import { addressToBytes32, bytes32ToAddress } from '@/utils/fieldValidations';
import { supportedNetworks } from '@/constants/supportedNetworks';

async function createMetadata(data: CreateFormData) {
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
    data.urls,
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
  const metadata = await createMetadata(data);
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



export const getAssetsBasicInfoBatch = async (
  chainId: number,
  hashlistsContractAddress: string,
  assetAddresses: string[]
): Promise<ILSP8Asset[]> => {
  try {
    const network = getNetwork(chainId);
    const rpcUrl = network.rpcUrl;
    const provider = new ethers.JsonRpcProvider(rpcUrl, chainId, {
      staticNetwork: ethers.Network.from(chainId),
    });

    const hashlistsContract = new ethers.Contract(
      hashlistsContractAddress,
      HashlistsProtocolABI,
      provider
    );

    const metadataKey = ethers.keccak256(ethers.toUtf8Bytes('LSP4Metadata'));
    const metadataKeys = new Array(assetAddresses.length).fill(metadataKey);
    
    const ids = assetAddresses.map((address) => addressToBytes32(address));

    const metadataResults = await hashlistsContract.getDataBatchForTokenIds(
      ids,
      metadataKeys
    );

    debugger;

    // const assetsInfo: ILSP8Asset[] = batchResults.map((assetData, index) => {
    //   const assetFetchedData = lspAsset.interface.decodeFunctionResult(
    //     'fetchData',
    //     assetData
    //   );

    //   const name = String(assetFetchedData[1].value);
    //   const symbol = String(assetFetchedData[2].value);
    //   const metadata = assetFetchedData[3].value;
    //   const creators = assetFetchedData[4].value;

    //   if (metadata) {
    //     metadata.LSP4Metadata.icons = metadata.LSP4Metadata.icon;
    //   }

    //   return {
    //     name: name,
    //     symbol: symbol,
    //     address: batchCalls[index].assetAddress,
    //     metadata: metadata ? metadata.LSP4Metadata : null,
    //     creators,
    //     networkId: chainId,
    //   } as ILSP8Asset;
    // });

    return assetsInfo;
  } catch (error) {
    console.error('Error in batch fetching asset metadata:', error);
    return [];
  }
};


// todo do we need to check if interface is supported?
export const getAssetBasicInfo = async (
  chainId: number,
  assetAddress: string
): Promise<ILSP8Asset | null> => {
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
      networkId: chainId,
    } as ILSP8Asset;
  } catch (error) {
    console.error('error getting metadata', error);
    return null;
  }
};

export const fetchAllMintedCuratedLists = async (chainId: number) => {
  const currentNetwork = getNetwork(chainId);
  const hashlistsContractAddress = currentNetwork.hashlistsProtocolAddress;
  const rpcURLbyChainId = getNetwork(chainId).rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcURLbyChainId, chainId, {
    staticNetwork: ethers.Network.from(chainId),
  });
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
  const allAssets = [];
  const addresses = mintedAddresses
    .map((address: string) => bytes32ToAddress(address))
    .reverse();
  for (const asset of addresses) {
    allAssets.push({
      networkId: chainId,
      mintedAssetAddress: asset,
    });
  }
  return allAssets;
};

/**
 * For each network, fetch all the assets minted by the user, and store the address of the asset and the network id
 */
export const getAllNetworksUserAssets = async (walletAddress: string) => {
  // extract the keys from the supportedNetworks object
  const networksIds = Object.keys(supportedNetworks);

  const allAssets = [];
  for (const networkId of networksIds) {
    try {
      const mintedAssets = await getIssuedAssetsPerWallet(
        parseInt(networkId),
        walletAddress
      );
      for (const asset of mintedAssets) {
        allAssets.push({
          networkId: parseInt(networkId),
          mintedAssetAddress: asset,
        });
      }
    } catch (error) {
      console.error('Error fetching assets for network', networkId, error);
    }
  }
  return allAssets;
};

export const getIssuedAssetsPerWallet = async (
  chainId: number,
  walletAddress: string
) => {
  const currentNetwork = getNetwork(chainId);
  const hashlistsContractAddress = currentNetwork.hashlistsProtocolAddress;
  if (hashlistsContractAddress === '0x') {
    return []; //don't fetch undeployed contracts
  }
  const rpcURLbyChainId = getNetwork(chainId).rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcURLbyChainId, chainId, {
    staticNetwork: ethers.Network.from(chainId),
  });
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
    provider
  );

  const tokensIssued = await hashlistsContract.tokenIdsOf(walletAddress);
  return tokensIssued.map((id: string) => bytes32ToAddress(id));
};
