import { apiClient, setTokens, clearTokens } from './client';

export interface LoginParams {
  email: string;
  password: string;
}

export interface RegisterParams {
  email: string;
  password: string;
  name: string;
  department?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  avatarUrl: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

export async function login(params: LoginParams): Promise<AuthResponse> {
  const response = await apiClient.post('/auth/login', params);
  const data = response.data.data as AuthResponse;
  setTokens(data.accessToken, data.refreshToken);
  return data;
}

export async function register(params: RegisterParams): Promise<AuthResponse> {
  const response = await apiClient.post('/auth/register', params);
  const data = response.data.data as AuthResponse;
  setTokens(data.accessToken, data.refreshToken);
  return data;
}

export async function refreshToken(): Promise<AuthResponse> {
  const refreshTokenStr = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
  const response = await apiClient.post('/auth/refresh', { refreshToken: refreshTokenStr });
  const data = response.data.data as AuthResponse;
  setTokens(data.accessToken, data.refreshToken);
  return data;
}

export function logout() {
  clearTokens();
}
