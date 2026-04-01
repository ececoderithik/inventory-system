import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { submitOrder } from '../../services/ordersService';
import type { CreateOrderPayload } from '../../types/order';

type OrdersState = {
  loading: boolean;
  error: string | null;
  success: boolean;
  responseTime: number | null;
};

const initialState: OrdersState = {
  loading: false,
  error: null,
  success: false,
  responseTime: null,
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
  return error instanceof Error ? error.message : 'Failed to place order';
}

export const placeOrder = createAsyncThunk<
  { responseTime: number },
  CreateOrderPayload,
  { rejectValue: string }
>('orders/placeOrder', async (payload, { rejectWithValue }) => {
  try {
    const result = await submitOrder(payload);
    return { responseTime: result.responseTime };
  } catch (error: unknown) {
    return rejectWithValue(toErrorMessage(error));
  }
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    resetOrderState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.responseTime = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.responseTime = action.payload.responseTime;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload ?? action.error.message ?? 'Request failed';
      });
  },
});

export const { resetOrderState } = ordersSlice.actions;
export default ordersSlice.reducer;

