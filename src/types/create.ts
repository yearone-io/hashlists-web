export interface CreateFormData {
  title: string;
  ticker: string;
  type: string;
  tags: string[];
  urls: string[];
  description: string;
  icon: File | null;
  mainImage: File | null;
  by: string; // Creator address
}
