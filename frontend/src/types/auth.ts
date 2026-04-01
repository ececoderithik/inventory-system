export type Role = 'admin' | 'user';

export type AuthUser = {
  id?: string;
  email: string;
  role: Role;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  password: string;
  role: Role;
};
