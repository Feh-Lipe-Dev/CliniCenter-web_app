import { createContext, useContext } from 'react';
import type { LoginFormValues, RegisterFormValues } from './authSchemas';
import type { UserProfile } from './types';

export interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  sessionError: Error | null;
  signIn: (values: LoginFormValues) => Promise<UserProfile>;
  signUp: (values: RegisterFormValues) => Promise<void>;
  signOut: () => void;
  retryProfile: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }

  return context;
}
