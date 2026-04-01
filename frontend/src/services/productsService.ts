import type { ApiResult } from '../types/api';
import type { CreateProductPayload, Product, ProductsQuery } from '../types/product';
import { axiosInstance, withDuration } from './axiosInstance';

type ProductsResponse = Product[] | { source?: 'cache' | 'db'; data: Product[] };

export async function fetchProducts(query: ProductsQuery): Promise<ApiResult<Product[]>> {
  const response = withDuration(await axiosInstance.get<ProductsResponse>('/products', { params: query }));
  const data = Array.isArray(response.data) ? response.data : response.data.data;
  return { data, responseTime: response.duration };
}

export async function createProduct(payload: CreateProductPayload): Promise<ApiResult<Product>> {
  const response = withDuration(await axiosInstance.post<Product>('/products', payload));
  return { data: response.data, responseTime: response.duration };
}
