import axios from 'axios';
import type { ApiErrorResponse } from './types';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback;
  }

  if (!error.response) {
    return 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.';
  }

  switch (error.response.status) {
    case 401:
      return error.config?.url?.endsWith('/auth/login')
        ? 'E-mail ou senha inválidos.'
        : 'Sua sessão expirou. Entre novamente.';
    case 409:
      if (error.config?.url?.endsWith('/auth/register')) {
        return 'Este e-mail já está cadastrado.';
      }

      return typeof error.response.data?.error === 'string'
        ? error.response.data.error
        : 'Não foi possível concluir a operação porque há um conflito.';
    case 429:
      return 'Muitas tentativas. Aguarde um pouco antes de tentar novamente.';
    default: {
      if (error.response.status >= 500) {
        return 'Não foi possível concluir a solicitação. Tente novamente mais tarde.';
      }

      const message = error.response.data?.error;
      return typeof message === 'string' ? message : fallback;
    }
  }
}
