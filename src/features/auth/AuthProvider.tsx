import { useEffect, useState, type ReactNode } from 'react';
import axios from 'axios';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCurrentUser,
  login as loginRequest,
  register as registerRequest,
} from './authApi';
import type { LoginFormValues, RegisterFormValues } from './authSchemas';
import {
  AUTH_SESSION_EXPIRED_EVENT,
  clearAccessToken,
  getAccessToken,
  saveAccessToken,
} from '../../lib/auth/session';
import type { UserProfile } from './types';
import { AuthContext, type AuthContextValue } from './authContext';

const currentUserQueryKey = ['auth', 'current-user'] as const;

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [hasSession, setHasSession] = useState(() => getAccessToken() !== null);
  const profileQuery = useQuery({
    queryKey: currentUserQueryKey,
    queryFn: getCurrentUser,
    enabled: hasSession,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) =>
      !(axios.isAxiosError(error) && error.response?.status === 401) &&
      failureCount < 1,
  });

  useEffect(() => {
    const handleExpiredSession = () => {
      setHasSession(false);
      queryClient.removeQueries({ queryKey: currentUserQueryKey });
    };

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleExpiredSession);
    return () =>
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleExpiredSession);
  }, [queryClient]);

  async function signIn(values: LoginFormValues): Promise<UserProfile> {
    const result = await loginRequest(values);
    saveAccessToken(result.token);

    try {
      const user = await getCurrentUser();
      queryClient.setQueryData(currentUserQueryKey, user);
      setHasSession(true);
      return user;
    } catch (error) {
      clearAccessToken();
      queryClient.removeQueries({ queryKey: currentUserQueryKey });
      setHasSession(false);
      throw error;
    }
  }

  async function signUp(values: RegisterFormValues): Promise<void> {
    await registerRequest(values);
  }

  function signOut(): void {
    clearAccessToken();
    queryClient.removeQueries({ queryKey: currentUserQueryKey });
    setHasSession(false);
  }

  function retryProfile(): void {
    void profileQuery.refetch();
  }

  const value: AuthContextValue = {
    user: profileQuery.data ?? null,
    isLoading: hasSession && profileQuery.isPending,
    sessionError:
      hasSession && profileQuery.error instanceof Error ? profileQuery.error : null,
    signIn,
    signUp,
    signOut,
    retryProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
