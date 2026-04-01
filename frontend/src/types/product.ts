export type SortOption = 'price' | '-price' | 'createdAt' | '-createdAt';

export type Product = {
  _id: string;
  name: string;
  price: number;
  stock: number;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductsQuery = {
  page: number;
  limit: number;
  name: string;
  sort: SortOption;
};

export type CreateProductPayload = {
  name: string;
  price: number;
  stock: number;
};
