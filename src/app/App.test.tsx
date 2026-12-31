import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { getCurrentUser, login, register } from '../features/auth/authApi';
import { saveAccessToken } from '../lib/auth/session';
import type { UserProfile } from '../features/auth/types';

vi.mock('../features/auth/authApi', () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}));

const mockedLogin = vi.mocked(login);
const mockedRegister = vi.mocked(register);
const mockedGetCurrentUser = vi.mocked(getCurrentUser);

const attendant: UserProfile = {
  id: 'attendant-id',
  name: 'Maria Silva',
  email: 'maria@example.com',
  role: 'ATENDENTE',
  createdAt: '2026-01-15T10:00:00.000Z',
};

const admin: UserProfile = {
  ...attendant,
  id: 'admin-id',
  name: 'Alex Admin',
  email: 'admin@example.com',
  role: 'ADMIN',
};

beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState({}, '', '/');
  vi.resetAllMocks();
});

afterEach(cleanup);

describe('RF1 — autenticação e perfis', () => {
  it('autentica e carrega o perfil atual antes de abrir o dashboard', async () => {
    mockedLogin.mockResolvedValue({
      token: 'test-token',
      id: attendant.id,
      role: attendant.role,
    });
    mockedGetCurrentUser.mockResolvedValue(attendant);
    const user = userEvent.setup();

    render(<App />);

    await user.type(screen.getByLabelText('E-mail'), attendant.email);
    await user.type(screen.getByLabelText('Senha'), 'senha-segura');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(
      await screen.findByRole('heading', { name: 'Olá, Maria Silva' }),
    ).toBeInTheDocument();
    expect(mockedGetCurrentUser).toHaveBeenCalledOnce();
    expect(window.sessionStorage.getItem('clinicenter.access-token')).toBe(
      'test-token',
    );
  });

  it('valida o cadastro e encaminha para login após a API confirmar', async () => {
    mockedRegister.mockResolvedValue(attendant);
    const user = userEvent.setup();

    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Criar conta de atendente' }));
    await user.type(screen.getByLabelText('Nome'), attendant.name);
    await user.type(screen.getByLabelText('E-mail'), attendant.email);
    await user.type(screen.getByLabelText('Senha'), 'senha-segura');
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Cadastro concluído.');
    expect(mockedRegister).toHaveBeenCalledWith({
      name: attendant.name,
      email: attendant.email,
      password: 'senha-segura',
    });
  });

  it('oculta relatórios de atendente e bloqueia acesso direto', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    window.history.replaceState({}, '', '/relatorios');

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Olá, Maria Silva' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Relatórios' })).not.toBeInTheDocument();
    await waitFor(() => {
      expect(window.location.pathname).toBe('/dashboard');
    });
  });

  it('exibe relatórios na navegação de ADMIN', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(admin);
    window.history.replaceState({}, '', '/dashboard');

    render(<App />);

    expect(await screen.findAllByRole('link', { name: 'Relatórios' })).toHaveLength(2);
  });

  it('exibe o perfil atual e remove a sessão ao sair', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    window.history.replaceState({}, '', '/perfil');
    const user = userEvent.setup();

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Meu perfil' }),
    ).toBeInTheDocument();
    expect(screen.getByText(attendant.email)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sair' }));

    expect(
      await screen.findByRole('heading', { name: 'Acessar sua conta' }),
    ).toBeInTheDocument();
    expect(window.sessionStorage.getItem('clinicenter.access-token')).toBeNull();
  });
});
