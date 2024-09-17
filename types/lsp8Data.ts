import { LSP4DigitalAssetMetadata } from '@lukso/lsp-smart-contracts';

export interface ILSP8Asset {
  name: string;
  symbol: string;
  address: string;
  metadata?: LSP4DigitalAssetMetadata;
  creators: string[];
  networkId?: number;
}

export interface ICuratedListEntry {
  readonly addressOfEntry: string;
  readonly curatorNote: string;
}

export interface IInitialCuratedList {
  networkId: number;
  mintedAssetAddress: string;
}
