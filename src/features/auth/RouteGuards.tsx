import { Navigate, Outlet, useNavigate } from 'react-router';
import { getApiErrorMessage } from './apiErrorMessage';
import { useAuth } from './authContext';
import type { UserRole } from './types';

export function AuthLoading() {
  return (
    <main
      aria-busy="true"
      className="grid min-h-screen place-items-center bg-canvas px-5 text-text-secondary"
      role="status"
    >
      <p>Carregando sua sessão...</p>
    </main>
  );
}

function SessionProblem() {
  const { retryProfile, sessionError, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut(): void {
    signOut();
    navigate('/login', { replace: true });
  }

  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-5 text-center">
      <section aria-labelledby="session-error-title" className="max-w-md">
        <h1 className="text-2xl font-semibold text-brand-900" id="session-error-title">
          Não foi possível validar sua sessão
        </h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary" role="alert">
          {getApiErrorMessage(
            sessionError,
            'Tente novamente ou entre de novo mais tarde.',
          )}
        </p>
        <button
          className="mt-6 min-h-11 rounded-lg bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          onClick={retryProfile}
          type="button"
        >
          Tentar novamente
        </button>
        <button
          className="ml-3 min-h-11 rounded-lg border border-border px-5 py-3 text-sm font-semibold text-text-primary hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          onClick={handleSignOut}
          type="button"
        >
          Sair
        </button>
      </section>
    </main>
  );
}

export function RootRedirect() {
  const { isLoading, sessionError, user } = useAuth();

  if (isLoading) {
    return <AuthLoading />;
  }

  if (sessionError) {
    return <SessionProblem />;
  }

  return <Navigate replace to={user ? '/dashboard' : '/login'} />;
}

export function RequireAuth() {
  const { isLoading, sessionError, user } = useAuth();

  if (isLoading) {
    return <AuthLoading />;
  }

  if (sessionError) {
    return <SessionProblem />;
  }

  return user ? <Outlet /> : <Navigate replace to="/login" />;
}

export function RequireGuest() {
  const { isLoading, sessionError, user } = useAuth();

  if (isLoading) {
    return <AuthLoading />;
  }

  if (sessionError) {
    return <SessionProblem />;
  }

  return user ? <Navigate replace to="/dashboard" /> : <Outlet />;
}

interface RequireRoleProps {
  allowedRoles: readonly UserRole[];
}

export function RequireRole({ allowedRoles }: RequireRoleProps) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate replace to="/dashboard" />;
  }

  return <Outlet />;
}
