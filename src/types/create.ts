export interface CreateFormData {
  title: string;
  ticker: string;
  //type: string;
  //tags: string[];
  urls: string[] | null;
  description: string;
  icon: string | null;
  image: File | null;
  by: string; // Creator address
}
