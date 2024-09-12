'use client';
import { ethers } from 'ethers';
import lsp3ProfileMetadataSchema from '@erc725/erc725.js/schemas/LSP3ProfileMetadata.json';
import lsp4DigitalAssetSchema from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';
import lsp9VaultSchema from '@erc725/erc725.js/schemas/LSP9Vault.json';
import { SupportedStandards } from '@lukso/lsp-smart-contracts';
import { ERC725, ERC725JSONSchema } from '@erc725/erc725.js';
import erc165ABI from '@/constants/ERC165ABI.json';
import { supportedNetworks } from '@/constants/supportedNetworks';
import { DecodeDataOutput } from '@erc725/erc725.js/build/main/src/types/decodeData';

/*
 * Initialize base provider to get current blockchain network
 * The RPC URL can also be passed as string manually, see:
 * https://docs.lukso.tech/tools/erc725js/getting-started
 */
const providerObject =
  typeof window !== 'undefined' && (window.lukso || window.ethereum);
const provider = providerObject
  ? new ethers.BrowserProvider(providerObject)
  : null;

/**
 * Checks if a smart contract has a certain ERC165 interface.
 *
 * @param contractAddress smart contract to call.
 * @param interfaceId interface ID to check.
 * @returns true if interface was detected.
 */
export async function supportsInterface(
  contractAddress: string,
  interfaceId: string
): Promise<boolean> {
  if (!provider) {
    console.error('Provider not available.');
    return false;
  }
  const contract = new ethers.Contract(contractAddress, erc165ABI, provider);
  try {
    return await contract.supportsInterface(interfaceId);
  } catch (error) {
    console.error('Error checking interface support:', error);
    return false;
  }
}

export interface IContractInterfaceDetails {
  status: boolean;
  data: DecodeDataOutput[];
}

export interface IEntryInterfaces {
  readonly isLSP3Profile?: IContractInterfaceDetails;
  readonly isLP4DigitalAsset?: IContractInterfaceDetails;
  readonly isLSP9Vault?: IContractInterfaceDetails;
  readonly isUknownContract?: IContractInterfaceDetails;
}

export async function readInterfaces(
  address: string,
  networkId: number
): Promise<IEntryInterfaces> {
  try {
    let isLSP3Profile = false;
    let isLSP4DigitalAsset = false;
    let isLSP9Vault = false;
    let isUknownContract = false;
    let result: DecodeDataOutput[] = [];
    const currentNetwork = supportedNetworks[networkId];
    const erc725js = new ERC725(
      [
        ...lsp3ProfileMetadataSchema,
        ...lsp4DigitalAssetSchema,
        ...lsp9VaultSchema,
      ] as ERC725JSONSchema[],
      address,
      currentNetwork.rpcUrl,
      { ipfsGateway: currentNetwork.ipfsGateway }
    );
    result = await erc725js.getData([
      'SupportedStandards:LSP3Profile',
      'SupportedStandards:LSP4DigitalAsset',
      'SupportedStandards:LSP9Vault',
      'LSP3Profile',
      'LSP4TokenName',
      'LSP4TokenSymbol',
      'LSP4Metadata',
    ]);
    isLSP3Profile = result[0].value == SupportedStandards.LSP3Profile.value;
    isLSP4DigitalAsset =
      result[1].value == SupportedStandards.LSP4DigitalAsset.value;
    isLSP9Vault = result[2].value == SupportedStandards.LSP9Vault.value;
    isUknownContract = !isLSP3Profile && !isLSP4DigitalAsset && !isLSP9Vault;
    return {
      isLSP3Profile: {
        status: isLSP3Profile,
        data: result.filter(
          r => r.name.includes('LSP3') && !r.name.includes('SupportedStandards')
        ),
      },
      isLP4DigitalAsset: {
        status: isLSP4DigitalAsset,
        data: result.filter(
          r => r.name.includes('LSP4') && !r.name.includes('SupportedStandards')
        ),
      },
      isLSP9Vault: {
        status: isLSP9Vault,
        data: [],
      },
      isUknownContract: {
        status: isUknownContract,
        data: [],
      },
    };
  } catch (error) {
    console.log('Error reading interfaces for: ', address, error);
    return {};
  }
}

export const getContractLabels = (interfaces: any) => {
  let contractLabels = [];
  if (interfaces.isLSP3Profile && interfaces.isLSP3Profile.status) {
    contractLabels.push('Universal Profile');
  }
  if (interfaces.isLP4DigitalAsset && interfaces.isLP4DigitalAsset.status) {
    contractLabels.push('Digital Asset');
  }
  if (interfaces.isLSP9Vault && interfaces.isLSP9Vault.status) {
    contractLabels.push('Universal Vault');
  }
  if (interfaces.isUknownContract && interfaces.isUknownContract.status) {
    contractLabels.push('Unknown Contract');
  }
  return contractLabels;
};

// HOW TO USE:
// import { INTERFACE_IDS } from '@lukso/lsp-smart-contracts/constants'
// const isLSP0 = await supportsInterface( contractAddress, INTERFACE_IDS.LSP0ERC725Account)

/*
Supported interfaces from lsp-smart-contracts library:

INTERFACE_IDS.ERC165                        INTERFACE_IDS.ERC20
INTERFACE_IDS.ERC223                        INTERFACE_IDS.ERC721
INTERFACE_IDS.ERC721Metadata                INTERFACE_IDS.ERC725X
INTERFACE_IDS.ERC725Y                       INTERFACE_IDS.ERC777
INTERFACE_IDS.ERC1155         

INTERFACE_IDS.LSP0ERC725Account             INTERFACE_IDS.LSP1UniversalReceiver
INTERFACE_IDS.LSP6KeyManager                INTERFACE_IDS.LSP7DigitalAsset
INTERFACE_IDS.LSP8IdentifiableDigitalAsset  INTERFACE_IDS.LSP9Vault
INTERFACE_IDS.LSP11BasicSocialRecovery      INTERFACE_IDS.LSP14Ownable2Step
INTERFACE_IDS.LSP17Extendable               INTERFACE_IDS.LSP17Extension
INTERFACE_IDS.LSP20CallVerification         INTERFACE_IDS.LSP20CallVerifier
INTERFACE_IDS.LSP25ExecuteRelayCall 
*/
