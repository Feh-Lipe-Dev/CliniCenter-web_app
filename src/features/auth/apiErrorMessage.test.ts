import { describe, expect, it } from 'vitest';
import { getApiErrorMessage } from './apiErrorMessage';

describe('getApiErrorMessage', () => {
  it('uses the API conflict message for appointment scheduling conflicts', () => {
    const error = {
      isAxiosError: true,
      config: { url: '/consultas' },
      response: {
        status: 409,
        data: { error: 'O médico já possui uma consulta agendada nesse horário.' },
      },
    };

    expect(getApiErrorMessage(error, 'Falha ao agendar.')).toBe(
      'O médico já possui uma consulta agendada nesse horário.',
    );
  });

  it('keeps the duplicate-email message for registration conflicts', () => {
    const error = {
      isAxiosError: true,
      config: { url: '/auth/register' },
      response: {
        status: 409,
        data: { error: 'Este e-mail já está cadastrado.' },
      },
    };

    expect(getApiErrorMessage(error, 'Falha ao cadastrar.')).toBe(
      'Este e-mail já está cadastrado.',
    );
  });
});
