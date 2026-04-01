import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { createProduct, fetchProducts } from '../../services/productsService';
import type { CreateProductPayload, Product, ProductsQuery } from '../../types/product';

type ProductsState = {
  data: Product[];
  loading: boolean;
  error: string | null;
  responseTime: number | null;
  createLoading: boolean;
  createError: string | null;
};

const initialState: ProductsState = {
  data: [],
  loading: false,
  error: null,
  responseTime: null,
  createLoading: false,
  createError: null,
};

function toErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string') {
      return message;
    }
    if (Array.isArray(message) && message.length > 0) {
      return String(message[0]);
    }
  }
  return error instanceof Error ? error.message : 'Request failed';
}

export const getProducts = createAsyncThunk<
  { data: Product[]; responseTime: number },
  ProductsQuery,
  { rejectValue: string }
>('products/getProducts', async (query, { rejectWithValue }) => {
  try {
    return await fetchProducts(query);
  } catch (error: unknown) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const addProduct = createAsyncThunk<
  Product,
  CreateProductPayload,
  { rejectValue: string }
>('products/addProduct', async (payload, { rejectWithValue }) => {
  try {
    const result = await createProduct(payload);
    return result.data;
  } catch (error: unknown) {
    return rejectWithValue(toErrorMessage(error));
  }
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProducts.fulfilled, (state, action) => {
        console.log('API response:', action.payload);
        state.loading = false;
        state.data = action.payload.data;
        state.responseTime = action.payload.responseTime;
      })
      .addCase(getProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? action.error.message ?? 'Request failed';
      })
      .addCase(addProduct.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.createLoading = false;
        state.data = [action.payload, ...state.data];
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.createLoading = false;
        state.createError = action.payload ?? action.error.message ?? 'Failed to create product';
      });
  },
});

export default productsSlice.reducer;

