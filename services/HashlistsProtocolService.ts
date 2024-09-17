import { ERC725 } from '@erc725/erc725.js';
import LSP4DigitalAssetSchema from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';
import { ethers } from 'ethers';
import HashlistsProtocolABI from '../abis/HashlistsProtocolABI.json';
import CuratedListABI from '../abis/CuratedListABI.json';
import { CreateFormData } from '@/types/create';
import { pintJsonToIpfs } from '@/utils/ipfs';
import { ILSP8Asset } from '@/types/lsp8Data';
import { getNetwork } from '@/utils/utils';
import { generateLSP4JSON, Image } from '@lukso/lsp-utils';
import { hashData } from '@erc725/erc725.js/build/main/src/lib/utils';
import { bytes32ToAddress } from '@/utils/fieldValidations';
import { supportedNetworks } from '@/constants/supportedNetworks';
import { fetchImageBytes } from '@/utils/interfaceDetection';
import { LSP4DigitalAssetMetadata } from '@lukso/lsp-smart-contracts';

async function processImageData(
  ipfsGateway: string,
  imageIpfsHash: string,
  imageWidth: number,
  imageHeight: number
): Promise<Image> {
  const verificationMethod = 'keccak256(bytes)';
  const ipfsUrl = `ipfs://${imageIpfsHash}`;
  const imageBytes = await fetchImageBytes(ipfsGateway, ipfsUrl);
  const imageHash = hashData(imageBytes, verificationMethod);
  return {
    width: imageWidth,
    height: imageHeight,
    url: ipfsUrl,
    verification: {
      method: verificationMethod,
      data: imageHash,
    },
  };
}

async function createMetadata(
  data: CreateFormData,
  ipfsGateway: string
): Promise<string> {
  const icons: Image[] = [];
  const images: Image[] = [];
  if (data.icon && data.iconIpfsHash) {
    icons.push(
      await processImageData(
        ipfsGateway,
        data.iconIpfsHash,
        data.iconWidth!,
        data.iconHeight!
      )
    );
  }
  if (data.image && data.imageIpfsHash) {
    images.push(
      await processImageData(
        ipfsGateway,
        data.imageIpfsHash,
        data.imageWidth!,
        data.imageHeight!
      )
    );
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
          lsp8images: [],
          lsp7images: [],
          images: images,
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
  ipfsGateway: string,
  data: CreateFormData
): Promise<string | null> => {
  const signer = await provider?.getSigner();
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
    signer
  );
  const metadata = await createMetadata(data, ipfsGateway);
  const lsp8CollectionMetadataIpfsHash = await pintJsonToIpfs(metadata);
  console.log('✨ Minting new NFT...', lsp8CollectionMetadataIpfsHash);
  const curatedListEncodeMetadata = ERC725.encodeData(
    [
      {
        keyName: 'LSP4Metadata',
        value: {
          json: JSON.parse(metadata),
          url: `ipfs://${lsp8CollectionMetadataIpfsHash}`,
        },
      },
    ],
    LSP4DigitalAssetSchema
  );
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

export const updateCuratedListDetails = async (
  provider: ethers.BrowserProvider,
  curatedListAddress: string,
  ipfsGateway: string,
  data: CreateFormData
): Promise<void> => {
  try {
    const signer = await provider?.getSigner();
    const curatedListContract = new ethers.Contract(
      curatedListAddress,
      CuratedListABI,
      signer
    );
    const curatedListOwner = await curatedListContract.owner();
    if (
      curatedListOwner.toLowerCase() !==
      (await signer.getAddress()).toLowerCase()
    ) {
      throw new Error('Only the protocol owner can update the metadata');
    }

    const metadata = await createMetadata(data, ipfsGateway);
    const lsp8CollectionMetadataIpfsHash = await pintJsonToIpfs(metadata);
    const curatedListEncodedMetadata = ERC725.encodeData(
      [
        {
          keyName: 'LSP4Metadata',
          value: {
            json: JSON.parse(metadata),
            url: `ipfs://${lsp8CollectionMetadataIpfsHash}`,
          },
        },
        {
          keyName: 'LSP4TokenName',
          value: data.title,
        },
        {
          keyName: 'LSP4TokenSymbol',
          value: data.ticker,
        },
      ],
      LSP4DigitalAssetSchema
    );
    const tx = await curatedListContract.setDataBatch(
      curatedListEncodedMetadata.keys,
      curatedListEncodedMetadata.values
    );
    const receipt = await tx.wait();
    console.log('Curated list metadata update tx:', receipt);
  } catch (error) {
    // @ts-ignore
    console.error('Error updating curated list metadata', error.message);
    throw 'Error updating curated list metadata';
  }
};

export const updateProtocolMetadata = async (
  provider: ethers.BrowserProvider,
  hashlistsContractAddress: string,
  ipfsGateway: string,
  data: CreateFormData
): Promise<void> => {
  try {
    const signer = await provider?.getSigner();
    const hashlistsContract = new ethers.Contract(
      hashlistsContractAddress,
      HashlistsProtocolABI,
      signer
    );
    const protocolOwner = await hashlistsContract.owner();
    if (
      protocolOwner.toLowerCase() !== (await signer.getAddress()).toLowerCase()
    ) {
      throw new Error('Only the protocol owner can update the metadata');
    }

    const metadata = await createMetadata(data, ipfsGateway);
    const lsp8CollectionMetadataIpfsHash = await pintJsonToIpfs(metadata);
    const protocolEncodedMetadata = ERC725.encodeData(
      [
        {
          keyName: 'LSP4Metadata',
          value: {
            json: JSON.parse(metadata),
            url: `ipfs://${lsp8CollectionMetadataIpfsHash}`,
          },
        },
      ],
      LSP4DigitalAssetSchema
    );
    const tx = await hashlistsContract.setData(
      protocolEncodedMetadata.keys[0],
      protocolEncodedMetadata.values[0]
    );
    const receipt = await tx.wait();
    console.log('Protocol metadata update tx:', receipt);
  } catch (error) {
    // @ts-ignore
    console.error('Error updating protocol metadata', error.message);
    alert('Error updating protocol metadata');
  }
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
  networkId: number,
  assetAddress: string
): Promise<ILSP8Asset | null> => {
  console.log(
    'getAssetBasicInfo for network and address:',
    networkId,
    assetAddress
  );
  try {
    const network = getNetwork(networkId);
    const rpcUrl = network.rpcUrl;
    const ipfsUrl = network.ipfsGateway;
    let name: string,
      symbol: string,
      metadata: { LSP4Metadata: LSP4DigitalAssetMetadata },
      creators: any;

    const lspAsset = new ERC725(LSP4DigitalAssetSchema, assetAddress, rpcUrl, {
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
    name = String(assetFetchedData[1].value);
    symbol = String(assetFetchedData[2].value);
    metadata = assetFetchedData[3].value as { LSP4Metadata: LSP4DigitalAssetMetadata };
    creators = assetFetchedData[4].value;

    return {
      name: name,
      symbol: symbol,
      address: assetAddress,
      metadata: metadata ? metadata.LSP4Metadata : null,
      creators,
      networkId: networkId,
    } as ILSP8Asset;
  } catch (error) {
    console.error('error getting metadata', error);
    return null;
  }
};

export const fetchAllMintedCuratedLists = async (networkId: number) => {
  const currentNetwork = getNetwork(networkId);
  const hashlistsContractAddress = currentNetwork.hashlistsProtocolAddress;
  const rpcURLbyChainId = getNetwork(networkId).rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcURLbyChainId, networkId, {
    staticNetwork: ethers.Network.from(networkId),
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
      networkId: networkId,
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
  networkId: number,
  walletAddress: string
) => {
  const currentNetwork = getNetwork(networkId);
  const hashlistsContractAddress = currentNetwork.hashlistsProtocolAddress;
  if (hashlistsContractAddress === '0x') {
    return []; //don't fetch undeployed contracts
  }
  const rpcURLbyChainId = getNetwork(networkId).rpcUrl;
  const provider = new ethers.JsonRpcProvider(rpcURLbyChainId, networkId, {
    staticNetwork: ethers.Network.from(networkId),
  });
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
    provider
  );

  const tokensIssued = await hashlistsContract.tokenIdsOf(walletAddress);
  return tokensIssued.map((id: string) => bytes32ToAddress(id));
};
