import { createSlice } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'inventory-theme';

function getInitialTheme(): ThemeMode {
  const stored = Cookies.get(STORAGE_KEY);
  return stored === 'dark' ? 'dark' : 'light';
}

type ThemeState = {
  mode: ThemeMode;
};

const initialState: ThemeState = {
  mode: getInitialTheme(),
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
      Cookies.set(STORAGE_KEY, state.mode, { expires: 365 });
    },
  },
});

export const { toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
