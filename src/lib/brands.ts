import data from "../../content/brands.json";

export interface Brand {
  name: string;
  real: boolean;
  official_domain: string;
  color: string;
  text_color: string;
  wordmark: string;
}

const brands = data.brands as Record<string, Brand>;

export const brandFor = (key?: string): Brand | undefined => (key ? brands[key] : undefined);
