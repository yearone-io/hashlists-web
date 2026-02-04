import { ethers } from 'ethers';
import { ERC725, ERC725JSONSchema, supportsInterface } from '@erc725/erc725.js';
import LSP12Schema from '@erc725/erc725.js/schemas/LSP12IssuedAssets.json';

import UniversalProfileContract from '@lukso/lsp-smart-contracts/artifacts/UniversalProfile.json';
import { INTERFACE_IDS } from '@lukso/lsp-smart-contracts/constants';
import { supportedNetworks } from '@/constants/supportedNetworks';

const assertWritableNetwork = (networkId: number) => {
  if (supportedNetworks[networkId]?.readOnly) {
    throw new Error('This network is configured as read-only');
  }
};

export async function registerAssets(
  provider: ethers.BrowserProvider,
  currentNetwork: any,
  issuedAssets: string[],
  newAssets: string[]
): Promise<void> {
  assertWritableNetwork(parseInt(currentNetwork?.chainId || '0'));
  issuedAssets = issuedAssets.map(asset => asset.toLowerCase());
  newAssets = newAssets.filter(
    asset => !issuedAssets.includes(asset.toLowerCase())
  );
  if (newAssets.length === 0) {
    return;
  }
  const signer = await provider?.getSigner();
  // create ERC725 instance
  const erc725 = new ERC725(
    LSP12Schema as ERC725JSONSchema[],
    signer.address,
    currentNetwork?.rpcUrl,
    { ipfsGateway: currentNetwork?.ipfsGateway }
  );

  // Encode transaction data of new assets
  const newIssuedAssetMap: {
    keyName: string;
    dynamicKeyParts: string;
    value: string[];
  }[] = await Promise.all(
    newAssets.map(async (asset, index) => {
      return {
        keyName: 'LSP12IssuedAssetsMap:<address>',
        dynamicKeyParts: asset,
        value: [
          INTERFACE_IDS.LSP8IdentifiableDigitalAsset,
          ERC725.encodeValueType(
            'uint128',
            BigInt(issuedAssets.length + index)
          ),
        ],
      };
    }, [])
  );

  const { keys: lsp12DataKeys, values: lsp12Values } = erc725.encodeData([
    {
      keyName: 'LSP12IssuedAssets[]',
      value: newAssets,
      startingIndex: issuedAssets.length,
      totalArrayLength: issuedAssets.length + newAssets.length,
    },
    ...newIssuedAssetMap,
  ]);

  // Universal Profile Contract Instance
  const myUniversalProfileContract = new ethers.Contract(
    signer.address,
    UniversalProfileContract.abi,
    signer
  );

  myUniversalProfileContract
    .setDataBatch(lsp12DataKeys, lsp12Values)
    .then((tx: any) => {
      // Reset new asset list
      const explorerLink = currentNetwork
        ? `${currentNetwork.explorer}tx/${tx.hash}`
        : '#';
      return explorerLink;
    })
    .catch((error: any) => {
      throw error;
    });
}
