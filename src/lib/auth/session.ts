const ACCESS_TOKEN_KEY = 'clinicenter.access-token';

export const AUTH_SESSION_EXPIRED_EVENT = 'clinicenter:auth-session-expired';

export function getAccessToken(): string | null {
  return window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function saveAccessToken(token: string): void {
  window.sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken(): void {
  window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
}
