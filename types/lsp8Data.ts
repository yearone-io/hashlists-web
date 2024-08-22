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
}

export interface IListEntry {
  addressOfEntry: string;
  extractedMetadata?: any; // todo: this is tbd
  curatorNote?: string; // todo: this is tbd
}
