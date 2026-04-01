import axios from 'axios';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

type RequestMetadata = {
  startTime: number;
};

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    metadata?: RequestMetadata;
  }
}

export const http = axios.create({
  baseURL: 'http://localhost:3000/v1',
});

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.metadata = { startTime: Date.now() };
  return config;
});

http.interceptors.response.use(
  (response: AxiosResponse) => {
    const startTime = response.config.metadata?.startTime ?? Date.now();
    (response as AxiosResponse & { duration: number }).duration = Date.now() - startTime;
    return response;
  },
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.config) {
      const startTime = error.config.metadata?.startTime ?? Date.now();
      (error as unknown as { duration: number }).duration = Date.now() - startTime;
    }
    return Promise.reject(error);
  },
);

export function withDuration<T>(response: AxiosResponse<T>): AxiosResponse<T> & { duration: number } {
  return response as AxiosResponse<T> & { duration: number };
}
