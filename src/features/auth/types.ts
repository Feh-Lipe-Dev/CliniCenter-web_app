export type UserRole = 'ADMIN' | 'ATENDENTE';

export interface LoginResponse {
  token: string;
  id: string;
  role: UserRole;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface ApiErrorResponse {
  error?: string;
}
