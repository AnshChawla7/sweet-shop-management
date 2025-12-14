export type User = {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'admin';
};

export type Sweet = {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  created_at: string;
  updated_at: string;
};

export type AuthResponse = {
  user: User;
  token: string;
};

export type LoginCredentials = {
  username: string;
  password: string;
};

export type RegisterCredentials = {
  username: string;
  email: string;
  password: string;
};

export type CreateSweetDto = {
  name: string;
  category: string;
  price: number;
  quantity?: number;
};

export type UpdateSweetDto = {
  name?: string;
  category?: string;
  price?: number;
  quantity?: number;
};
