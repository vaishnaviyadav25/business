export interface Product {
  id: string;
  category: string;
  name: string;
  price: number;
  images: string[];
  desc: string;
  material: string;
  size: string;
  care: string;
}

export const INITIAL_PRODUCTS: Product[] = [];
