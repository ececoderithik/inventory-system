import axios from 'axios';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '../config/api';

type RequestMetadata = {
  startTime: number;
};

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    metadata?: RequestMetadata;
  }
}

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
});

const TOKEN_KEY = 'token';

axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.metadata = { startTime: Date.now() };

  const token = Cookies.get(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    const startedAt = response.config.metadata?.startTime ?? Date.now();
    (response as AxiosResponse & { duration: number }).duration = Date.now() - startedAt;
    return response;
  },
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.config) {
      const startedAt = error.config.metadata?.startTime ?? Date.now();
      (error as unknown as { duration: number }).duration = Date.now() - startedAt;
    }
    return Promise.reject(error);
  },
);

export function withDuration<T>(response: AxiosResponse<T>): AxiosResponse<T> & { duration: number } {
  return response as AxiosResponse<T> & { duration: number };
}
