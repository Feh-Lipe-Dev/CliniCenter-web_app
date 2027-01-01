import { apiClient } from '../../lib/api/client';
import type { LoginResponse, UserProfile } from './types';
import type { LoginFormValues, RegisterFormValues } from './authSchemas';

export async function login(credentials: LoginFormValues): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/login', credentials);

  return response.data;
}

export async function register(values: RegisterFormValues): Promise<UserProfile> {
  const response = await apiClient.post<UserProfile>('/auth/register', values);

  return response.data;
}

export async function getCurrentUser(): Promise<UserProfile> {
  const response = await apiClient.get<UserProfile>('/users/me');

  return response.data;
}
