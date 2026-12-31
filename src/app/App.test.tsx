import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { getCurrentUser, login, register } from '../features/auth/authApi';
import { saveAccessToken } from '../lib/auth/session';
import type { UserProfile } from '../features/auth/types';
import {
  listPatients,
  listDoctors,
  listSpecialties,
  getPatient,
  createPatient,
} from '../features/registry/registryApi';
import type { Patient } from '../features/registry/registryApi';

vi.mock('../features/auth/authApi', () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}));

vi.mock('../features/registry/registryApi', () => ({
  listPatients: vi.fn(),
  listDoctors: vi.fn(),
  listSpecialties: vi.fn(),
  getPatient: vi.fn(),
  createPatient: vi.fn(),
  updatePatient: vi.fn(),
  deletePatient: vi.fn(),
  getDoctor: vi.fn(),
  createDoctor: vi.fn(),
  updateDoctor: vi.fn(),
  deleteDoctor: vi.fn(),
  getSpecialty: vi.fn(),
  createSpecialty: vi.fn(),
  updateSpecialty: vi.fn(),
  deleteSpecialty: vi.fn(),
}));

const mockedLogin = vi.mocked(login);
const mockedRegister = vi.mocked(register);
const mockedGetCurrentUser = vi.mocked(getCurrentUser);
const mockedListPatients = vi.mocked(listPatients);
const mockedListDoctors = vi.mocked(listDoctors);
const mockedListSpecialties = vi.mocked(listSpecialties);
const mockedGetPatient = vi.mocked(getPatient);
const mockedCreatePatient = vi.mocked(createPatient);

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

const patient: Patient = {
  id: 'patient-id',
  name: 'Joana Exemplo',
  cpf: '52998224725',
  birthDate: '1990-04-12',
  email: 'joana@example.com',
  phone: null,
};

beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState({}, '', '/');
  vi.resetAllMocks();
});

afterEach(cleanup);

describe('RF1/RF2 — autenticação e cadastros clínicos', () => {
  it('autentica e carrega o perfil atual antes de abrir o dashboard', async () => {
    window.history.replaceState({}, '', '/login');
    mockedLogin.mockResolvedValue({
      token: 'test-token',
      id: attendant.id,
      role: attendant.role,
    });
    mockedGetCurrentUser.mockResolvedValue(attendant);
    const user = userEvent.setup();

    render(<App />);

    await screen.findByRole('heading', { name: 'Acessar sua conta' });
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
    await screen.findByRole('heading', { name: 'Acessar sua conta' });
    await user.click(screen.getByRole('link', { name: 'Criar conta de atendente' }));
    await screen.findByRole('heading', { name: 'Criar conta' });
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

  it('carrega e apresenta pacientes com paginação da API', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    mockedListPatients.mockResolvedValue({
      data: [patient],
      meta: { totalRecords: 1, currentPage: 1, limit: 10, totalPages: 1 },
    });
    window.history.replaceState({}, '', '/pacientes');

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Joana Exemplo' }),
    ).toBeInTheDocument();
    expect(mockedListPatients).toHaveBeenCalledWith({ page: 1, limit: 10 });
    expect(screen.getByText('12/04/1990')).toBeInTheDocument();
  });

  it('bloqueia para atendente o acesso direto ao cadastro de médicos', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    window.history.replaceState({}, '', '/medicos/novo');

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Olá, Maria Silva' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Cadastrar médico' }),
    ).not.toBeInTheDocument();
    expect(mockedListDoctors).not.toHaveBeenCalled();
    expect(mockedListSpecialties).not.toHaveBeenCalled();
  });

  it('oculta a ação de cadastro de médicos para atendente', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    mockedListDoctors.mockResolvedValue({
      data: [],
      meta: { totalRecords: 0, currentPage: 1, limit: 10, totalPages: 0 },
    });
    mockedListSpecialties.mockResolvedValue({
      data: [],
      meta: { totalRecords: 0, currentPage: 1, limit: 10, totalPages: 0 },
    });
    window.history.replaceState({}, '', '/medicos');

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Médicos' })).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Cadastrar médico' }),
    ).not.toBeInTheDocument();
  });

  it('oculta a ação de cadastro de especialidades para atendente', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    mockedListSpecialties.mockResolvedValue({
      data: [],
      meta: { totalRecords: 0, currentPage: 1, limit: 10, totalPages: 0 },
    });
    window.history.replaceState({}, '', '/especialidades');

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Especialidades' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Cadastrar especialidade' }),
    ).not.toBeInTheDocument();
  });

  it('mantém edição para atendente, mas não permite excluir paciente', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    mockedGetPatient.mockResolvedValue(patient);
    window.history.replaceState({}, '', `/pacientes/${patient.id}`);

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Joana Exemplo' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Editar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Excluir' })).not.toBeInTheDocument();
  });

  it('exibe ação de cadastro de médico para ADMIN', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(admin);
    mockedListDoctors.mockResolvedValue({
      data: [],
      meta: { totalRecords: 0, currentPage: 1, limit: 10, totalPages: 0 },
    });
    mockedListSpecialties.mockResolvedValue({
      data: [],
      meta: { totalRecords: 0, currentPage: 1, limit: 10, totalPages: 0 },
    });
    window.history.replaceState({}, '', '/medicos');

    render(<App />);

    expect(
      await screen.findByRole('link', { name: 'Cadastrar médico' }),
    ).toBeInTheDocument();
  });

  it('aplica a máscara do CPF enquanto digita e envia somente dígitos à API', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    mockedCreatePatient.mockResolvedValue(patient);
    mockedGetPatient.mockResolvedValue(patient);
    window.history.replaceState({}, '', '/pacientes/novo');
    const user = userEvent.setup();

    render(<App />);

    await screen.findByRole('heading', { name: 'Cadastrar paciente' });
    await user.type(screen.getByLabelText('Nome'), patient.name);
    const cpfInput = screen.getByLabelText('CPF');
    await user.type(cpfInput, patient.cpf);

    expect(cpfInput).toHaveValue('529.982.247-25');

    await user.type(screen.getByLabelText('Data de nascimento'), patient.birthDate);
    await user.type(screen.getByLabelText('E-mail'), patient.email);
    await user.click(screen.getByRole('button', { name: 'Cadastrar paciente' }));

    await waitFor(() => {
      expect(mockedCreatePatient).toHaveBeenCalledWith({
        name: patient.name,
        cpf: patient.cpf,
        birthDate: patient.birthDate,
        email: patient.email,
        phone: null,
      });
    });
  });
});
