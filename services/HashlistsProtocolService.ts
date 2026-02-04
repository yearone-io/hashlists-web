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
import { hashData } from '@/utils/crypto';
import { bytes32ToAddress } from '@/utils/fieldValidations';
import { supportedNetworks } from '@/constants/supportedNetworks';
import { fetchImageBytes } from '@/utils/interfaceDetection';
import { LSP4DigitalAssetMetadata } from '@lukso/lsp-smart-contracts';
import { getRpcProvider, withRpcLimiter } from '@/utils/rpcClient';

const assertWritableNetwork = (networkId: number) => {
  if (supportedNetworks[networkId]?.readOnly) {
    throw new Error('This network is configured as read-only');
  }
};

type CachedAsset = { asset: ILSP8Asset | null; timestamp: number };
const ASSET_CACHE_TTL_MS = 5 * 60 * 1000;
const assetCache: Map<string, CachedAsset> = new Map();
const assetInFlight: Map<string, Promise<ILSP8Asset | null>> = new Map();
const ASSET_BATCH_CONCURRENCY = 3;

const mapWithConcurrency = async <T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> => {
  const results: R[] = new Array(items.length);
  let index = 0;

  const run = async () => {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current]);
    }
  };

  const runners = Array.from({ length: Math.min(limit, items.length) }, run);
  await Promise.all(runners);
  return results;
};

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

export const createNewCuratedList = async (
  provider: ethers.BrowserProvider,
  hashlistsContractAddress: string,
  ipfsGateway: string,
  data: CreateFormData
): Promise<string | null> => {
  const network = await provider.getNetwork();
  assertWritableNetwork(Number(network.chainId));
  const signer = await provider?.getSigner();
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
    signer
  );
  const metadata = await createMetadata(data, ipfsGateway);
  const lsp8CollectionMetadataIpfsHash = await pintJsonToIpfs(metadata);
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
    const network = await provider.getNetwork();
    assertWritableNetwork(Number(network.chainId));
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
    console.error('Error updating curated list metadata', error);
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
    const network = await provider.getNetwork();
    assertWritableNetwork(Number(network.chainId));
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
    console.error('Error updating protocol metadata', error);
    alert('Error updating protocol metadata');
  }
};

export const getAssetBasicInfo = async (
  networkId: number,
  assetAddress: string
): Promise<ILSP8Asset | null> => {
  const cacheKey = `${networkId}:${assetAddress.toLowerCase()}`;
  const cached = assetCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < ASSET_CACHE_TTL_MS) {
    return cached.asset;
  }
  const inFlight = assetInFlight.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  try {
    const promise = (async () => {
      const network = getNetwork(networkId);
      const lspAsset = new ERC725(
        LSP4DigitalAssetSchema,
        assetAddress,
        network.rpcUrl,
        {
          ipfsGateway: network.ipfsGateway,
          gas: 20_000_000,
        }
      );
      const assetFetchedData = await withRpcLimiter(networkId, () =>
        lspAsset.fetchData([
          'LSP4TokenName',
          'LSP4TokenSymbol',
          'LSP4Metadata',
          'LSP4Creators[]',
        ])
      );
      // Ensure metadata includes the full LSP4Metadata structure
      const metadata = assetFetchedData[2].value as {
        LSP4Metadata: LSP4DigitalAssetMetadata;
      };
      const asset = {
        name: String(assetFetchedData[0].value),
        symbol: String(assetFetchedData[1].value),
        address: assetAddress,
        metadata: metadata ? metadata.LSP4Metadata : undefined,
        creators: (assetFetchedData[3].value as string[]) || [],
        networkId,
      };
      assetCache.set(cacheKey, { asset, timestamp: Date.now() });
      return asset;
    })();

    assetInFlight.set(cacheKey, promise);
    const resolved = await promise;
    return resolved;
  } catch (error) {
    console.error('Error getting metadata', error);
    return null;
  } finally {
    assetInFlight.delete(cacheKey);
  }
};

export const getAssetBasicInfoBatch = async (
  networkId: number,
  assetAddresses: string[]
): Promise<ILSP8Asset[]> => {
  const results = await mapWithConcurrency(
    assetAddresses,
    ASSET_BATCH_CONCURRENCY,
    address => getAssetBasicInfo(networkId, address)
  );
  return results.filter(item => item && Object.keys(item).length > 0) as ILSP8Asset[];
};

export const fetchAllMintedCuratedLists = async (networkId: number) => {
  const currentNetwork = getNetwork(networkId);
  const hashlistsContractAddress = currentNetwork.hashlistsProtocolAddress;
  const provider = getRpcProvider(networkId);
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
    provider
  );

  const totalSupply = await hashlistsContract.totalSupply();
  const batchStaticCalls: string[] = [];
  for (let i = 0; i < Number(totalSupply); i++) {
    batchStaticCalls.push(
      hashlistsContract.interface.encodeFunctionData('tokenAt', [i])
    );
  }
  const mintedAddresses = await withRpcLimiter(networkId, () =>
    hashlistsContract.batchCalls.staticCall(batchStaticCalls)
  );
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

export const getAllNetworksUserAssets = async (walletAddress: string) => {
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
    return [];
  }
  const provider = getRpcProvider(networkId);
  const hashlistsContract = new ethers.Contract(
    hashlistsContractAddress,
    HashlistsProtocolABI,
    provider
  );

  const tokensIssued = await withRpcLimiter(networkId, () =>
    hashlistsContract.tokenIdsOf(walletAddress)
  );
  return tokensIssued.map((id: string) => bytes32ToAddress(id));
};
