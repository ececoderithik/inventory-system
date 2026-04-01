import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
};

const STORAGE_KEY = 'inventory_cart';

function loadInitialItems(): CartItem[] {
  const raw = Cookies.get(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const initialState: CartState = {
  items: loadInitialItems(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Omit<CartItem, 'quantity'>>) => {
      const existing = state.items.find((item) => item.productId === action.payload.productId);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }
      Cookies.set(STORAGE_KEY, JSON.stringify(state.items), { expires: 30 });
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.productId !== action.payload);
      Cookies.set(STORAGE_KEY, JSON.stringify(state.items), { expires: 30 });
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) => {
      const target = state.items.find((item) => item.productId === action.payload.productId);
      if (!target) return;
      target.quantity = Math.max(1, action.payload.quantity);
      Cookies.set(STORAGE_KEY, JSON.stringify(state.items), { expires: 30 });
    },
    clearCart: (state) => {
      state.items = [];
      Cookies.set(STORAGE_KEY, JSON.stringify(state.items), { expires: 30 });
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export type { CartItem };
export default cartSlice.reducer;
