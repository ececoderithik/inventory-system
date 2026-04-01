import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import Cookies from 'js-cookie';
import { axiosInstance } from '../../services/axiosInstance';
import type { AuthUser, LoginPayload, RegisterPayload, Role } from '../../types/auth';

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
};

type LoginResponse = {
  access_token?: string;
  token?: string;
  user?: Partial<AuthUser>;
};

type JwtPayload = {
  sub?: string;
  email?: string;
  role?: Role;
  exp?: number;
};

const TOKEN_KEY = 'token';
const TOKEN_COOKIE_OPTIONS = {
  expires: 7,
  secure: true,
  sameSite: 'strict' as const,
};

const initialToken = Cookies.get(TOKEN_KEY) ?? null;
const initialUser = initialToken ? resolveUser(initialToken) : null;

const initialState: AuthState = {
  user: initialUser,
  token: initialToken,
  loading: false,
  error: null,
  isAuthenticated: Boolean(initialToken && initialUser),
};

function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join(''),
    );
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

function resolveUser(token: string, user?: Partial<AuthUser>): AuthUser | null {
  const payload = decodeJwt(token);
  if (!payload?.email && !user?.email) {
    return null;
  }

  return {
    id: user?.id ?? payload?.sub,
    email: user?.email ?? payload?.email ?? '',
    role: (user?.role ?? payload?.role ?? 'user') as Role,
  };
}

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
  return error instanceof Error ? error.message : 'Authentication failed';
}

export const registerUser = createAsyncThunk<void, RegisterPayload, { rejectValue: string }>(
  'auth/registerUser',
  async (payload, { rejectWithValue }) => {
    try {
      await axiosInstance.post('/auth/register', payload);
    } catch (error: unknown) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const loginUser = createAsyncThunk<
  { token: string; user: AuthUser },
  LoginPayload,
  { rejectValue: string }
>('auth/loginUser', async (payload, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post<LoginResponse>('/auth/login', payload);
    const token = response.data.access_token ?? response.data.token;
    if (!token) {
      return rejectWithValue('Token not found in login response');
    }

    const user = resolveUser(token, response.data.user);
    if (!user) {
      return rejectWithValue('Could not resolve user from token');
    }

    Cookies.set(TOKEN_KEY, token, TOKEN_COOKIE_OPTIONS);
    return { token, user };
  } catch (error: unknown) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const restoreSession = createAsyncThunk<
  { token: string; user: AuthUser } | null,
  void,
  { rejectValue: string }
>('auth/restoreSession', async (_, { rejectWithValue }) => {
  try {
    const token = Cookies.get(TOKEN_KEY);
    if (!token) {
      return null;
    }
    const user = resolveUser(token);
    if (!user) {
      Cookies.remove(TOKEN_KEY, TOKEN_COOKIE_OPTIONS);
      return null;
    }
    return { token, user };
  } catch (error: unknown) {
    return rejectWithValue(toErrorMessage(error));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      Cookies.remove(TOKEN_KEY, TOKEN_COOKIE_OPTIONS);
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? action.error.message ?? 'Register failed';
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? action.error.message ?? 'Login failed';
        state.isAuthenticated = false;
      })
      .addCase(restoreSession.pending, (state) => {
        state.loading = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.loading = false;
        if (!action.payload) {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
          return;
        }
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? action.error.message ?? 'Failed to restore session';
        state.isAuthenticated = false;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
