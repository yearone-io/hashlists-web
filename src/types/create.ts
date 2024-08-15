export interface CreateFormData {
  title: string;
  ticker: string;
  //type: string;
  //tags: string[];
  urls: string[] | null;
  description: string;
  icon: File | null;
  iconWidth: number | null;
  iconHeight: number | null;
  iconIpfsHash: string | null;
  image: File | null;
  by: string; // Creator address
}
