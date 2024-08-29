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
  }[][];
  assets: any[];
  attributes: any[];
}

export interface ILSP8Asset {
  name: string;
  symbol: string;
  address: string;
  metadata?: ILSP8Metadata;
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
