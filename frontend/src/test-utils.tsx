import { configureStore } from '@reduxjs/toolkit';
import type { PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import authReducer from './features/auth/authSlice';
import cartReducer from './features/cart/cartSlice';
import ordersReducer from './features/orders/ordersSlice';
import productsReducer from './features/products/productsSlice';
import themeReducer from './features/theme/themeSlice';
import type { RootState } from './app/store';

export function createTestStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: {
      auth: authReducer,
      products: productsReducer,
      orders: ordersReducer,
      cart: cartReducer,
      theme: themeReducer,
    },
    preloadedState: preloadedState as RootState,
  });
}

export function TestProvider({
  store,
  children,
}: PropsWithChildren<{ store: ReturnType<typeof createTestStore> }>) {
  return <Provider store={store}>{children}</Provider>;
}
