import type { ApiResult } from '../types/api';
import type { CreateOrderPayload } from '../types/order';
import { axiosInstance, withDuration } from './axiosInstance';

export async function submitOrder(payload: CreateOrderPayload): Promise<ApiResult<null>> {
  const response = withDuration(await axiosInstance.post('/orders', payload));
  return { data: null, responseTime: response.duration };
}
