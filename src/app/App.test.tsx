import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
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
import {
  cancelAppointment,
  completeAppointment,
  createAppointment,
  getAppointmentsByDoctor,
  getAppointmentsByStatus,
  getDoctorsBySpecialty,
  getPatientsWithScheduledAppointments,
  listAppointments,
} from '../features/appointments/appointmentsApi';
import type { Appointment } from '../features/appointments/appointmentsApi';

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

vi.mock('../features/appointments/appointmentsApi', () => ({
  listAppointments: vi.fn(),
  createAppointment: vi.fn(),
  completeAppointment: vi.fn(),
  cancelAppointment: vi.fn(),
  getAppointmentsByStatus: vi.fn(),
  getAppointmentsByDoctor: vi.fn(),
  getDoctorsBySpecialty: vi.fn(),
  getPatientsWithScheduledAppointments: vi.fn(),
}));

const mockedLogin = vi.mocked(login);
const mockedRegister = vi.mocked(register);
const mockedGetCurrentUser = vi.mocked(getCurrentUser);
const mockedListPatients = vi.mocked(listPatients);
const mockedListDoctors = vi.mocked(listDoctors);
const mockedListSpecialties = vi.mocked(listSpecialties);
const mockedGetPatient = vi.mocked(getPatient);
const mockedCreatePatient = vi.mocked(createPatient);
const mockedListAppointments = vi.mocked(listAppointments);
const mockedCreateAppointment = vi.mocked(createAppointment);
const mockedCompleteAppointment = vi.mocked(completeAppointment);
const mockedCancelAppointment = vi.mocked(cancelAppointment);
const mockedAppointmentsByStatus = vi.mocked(getAppointmentsByStatus);
const mockedAppointmentsByDoctor = vi.mocked(getAppointmentsByDoctor);
const mockedDoctorsBySpecialty = vi.mocked(getDoctorsBySpecialty);
const mockedPatientsWithScheduledAppointments = vi.mocked(
  getPatientsWithScheduledAppointments,
);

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
  id: '4f833d59-c52e-4eaf-85cc-8a3c11a16ea4',
  name: 'Joana Exemplo',
  cpf: '52998224725',
  birthDate: '1990-04-12',
  email: 'joana@example.com',
  phone: null,
};

const doctor = {
  id: '7cdbcc60-245a-4a2d-b1ef-39352475bd86',
  name: 'Carlos Médico',
  crm: '12345-SP',
  email: 'carlos@example.com',
  phone: null,
  specialtyId: '92a2b20f-d265-4bd0-8b5a-8b65314e5537',
};

const appointment: Appointment = {
  id: 'appointment-id',
  doctorId: doctor.id,
  doctor: {
    ...doctor,
    specialty: {
      id: doctor.specialtyId,
      name: 'Clínica geral',
      description: null,
    },
  },
  patientId: patient.id,
  patient,
  dateTime: '2035-04-12T13:00:00.000Z',
  status: 'agendada',
  observations: null,
};

beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState({}, '', '/');
  vi.resetAllMocks();
  mockedListAppointments.mockResolvedValue({
    data: [],
    meta: { totalRecords: 0, currentPage: 1, limit: 5, totalPages: 0 },
  });
});

afterEach(cleanup);

describe('RF1/RF2/RF3/RF4 — autenticação, cadastros, consultas e dashboard', () => {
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

  it('mantém a navegação móvel em uma barra rolável com rótulos legíveis', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    window.history.replaceState({}, '', '/dashboard');

    render(<App />);

    await screen.findByRole('heading', { name: 'Olá, Maria Silva' });
    const mobileNavigation = screen
      .getAllByRole('navigation', { name: 'Navegação principal' })
      .find((navigation) => navigation.classList.contains('overflow-x-auto'));

    if (!mobileNavigation) {
      throw new Error('Navegação móvel não encontrada.');
    }

    expect(
      within(mobileNavigation).getByRole('link', { name: 'Consultas' }),
    ).toHaveClass('whitespace-nowrap', 'text-text-secondary');
    expect(
      within(mobileNavigation).queryByRole('link', { name: 'Relatórios' }),
    ).not.toBeInTheDocument();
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

  it('remove o aviso de filtro indisponível e mantém o estado vazio de especialidades', async () => {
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
      await screen.findByText('Ainda não há especialidades cadastradas.'),
    ).toBeVisible();
    expect(
      screen.queryByText('A API atual não oferece filtro por nome para esta lista.'),
    ).not.toBeInTheDocument();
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

  it('agenda consulta usando identificadores e horário ISO convertido do fuso local', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    mockedListPatients.mockResolvedValue({
      data: [patient],
      meta: { totalRecords: 1, currentPage: 1, limit: 100, totalPages: 1 },
    });
    mockedListDoctors.mockResolvedValue({
      data: [doctor],
      meta: { totalRecords: 1, currentPage: 1, limit: 100, totalPages: 1 },
    });
    mockedCreateAppointment.mockResolvedValue(appointment);
    mockedListAppointments.mockResolvedValue({
      data: [appointment],
      meta: { totalRecords: 1, currentPage: 1, limit: 10, totalPages: 1 },
    });
    window.history.replaceState({}, '', '/consultas/nova');
    const user = userEvent.setup();
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const dateTimeValue = `${futureDate.getFullYear()}-${String(futureDate.getMonth() + 1).padStart(2, '0')}-${String(futureDate.getDate()).padStart(2, '0')}T14:30`;

    render(<App />);

    await screen.findByRole('heading', { name: 'Agendar consulta' });
    await user.type(screen.getByLabelText('Paciente'), patient.name);
    await user.selectOptions(
      await screen.findByLabelText('Resultados para paciente'),
      patient.id,
    );
    await user.type(screen.getByLabelText('Médico'), doctor.name);
    await user.selectOptions(
      await screen.findByLabelText('Resultados para médico'),
      doctor.id,
    );
    await user.type(screen.getByLabelText('Data e hora'), dateTimeValue);
    await user.click(screen.getByRole('button', { name: 'Agendar consulta' }));

    await waitFor(() => {
      expect(mockedCreateAppointment).toHaveBeenCalledWith({
        doctorId: doctor.id,
        patientId: patient.id,
        dateTime: new Date(dateTimeValue).toISOString(),
      });
    });
    expect(
      await screen.findByText('Consulta agendada com sucesso.'),
    ).toBeInTheDocument();
  });

  it('lista consultas e envia filtros selecionados à API', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    mockedListAppointments.mockResolvedValue({
      data: [appointment],
      meta: { totalRecords: 1, currentPage: 1, limit: 10, totalPages: 1 },
    });
    window.history.replaceState({}, '', '/consultas');
    const user = userEvent.setup();

    render(<App />);

    expect(await screen.findByText('Joana Exemplo')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('De'), {
      target: { value: '2035-04-12' },
    });
    fireEvent.change(screen.getByLabelText('Até'), {
      target: { value: '2035-04-12' },
    });
    await user.selectOptions(screen.getByLabelText('Status'), 'agendada');

    await waitFor(() => {
      expect(mockedListAppointments).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        status: 'agendada',
        from: new Date('2035-04-12T00:00:00').toISOString(),
        to: new Date('2035-04-12T23:59:59.999').toISOString(),
      });
    });
  });

  it('pede confirmação antes de cancelar uma consulta agendada', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    mockedListAppointments.mockResolvedValue({
      data: [appointment],
      meta: { totalRecords: 1, currentPage: 1, limit: 10, totalPages: 1 },
    });
    mockedCancelAppointment.mockResolvedValue({
      ...appointment,
      status: 'cancelada',
    });
    window.history.replaceState({}, '', '/consultas');
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<App />);

    await screen.findByText('Joana Exemplo');
    await user.click(screen.getByRole('button', { name: 'Cancelar consulta' }));

    expect(confirmSpy).toHaveBeenCalledOnce();
    expect(confirmSpy).toHaveBeenCalledWith(expect.stringContaining('Joana Exemplo'));
    await waitFor(() => {
      expect(mockedCancelAppointment).toHaveBeenCalledWith(appointment.id);
    });
    confirmSpy.mockRestore();
  });

  it('registra atendimento e envia observações opcionais', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(attendant);
    mockedListAppointments.mockResolvedValue({
      data: [appointment],
      meta: { totalRecords: 1, currentPage: 1, limit: 10, totalPages: 1 },
    });
    mockedCompleteAppointment.mockResolvedValue({
      ...appointment,
      status: 'realizada',
      observations: 'Retorno em 30 dias.',
    });
    window.history.replaceState({}, '', '/consultas');
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText('Joana Exemplo');
    await user.click(screen.getByRole('button', { name: 'Registrar atendimento' }));
    await user.type(
      screen.getByLabelText('Observações (opcional)'),
      'Retorno em 30 dias.',
    );
    await user.click(screen.getByRole('button', { name: 'Confirmar atendimento' }));

    await waitFor(() => {
      expect(mockedCompleteAppointment).toHaveBeenCalledWith(
        appointment.id,
        'Retorno em 30 dias.',
      );
    });
  });

  it('carrega relatórios para ADMIN com os dados retornados pela API', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(admin);
    mockedAppointmentsByStatus.mockResolvedValue({
      data: [{ status: 'agendada', count: 4 }],
    });
    mockedAppointmentsByDoctor.mockResolvedValue({
      data: [
        {
          doctorId: doctor.id,
          doctorName: doctor.name,
          crm: doctor.crm,
          appointmentCount: 2,
        },
      ],
    });
    mockedDoctorsBySpecialty.mockResolvedValue({
      data: [
        {
          specialtyId: doctor.specialtyId,
          specialtyName: 'Clínica geral',
          doctorCount: 1,
        },
      ],
    });
    mockedPatientsWithScheduledAppointments.mockResolvedValue({
      data: [
        {
          patientId: patient.id,
          patientName: patient.name,
          scheduledAppointmentCount: 1,
        },
      ],
    });
    window.history.replaceState({}, '', '/relatorios');

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Consultas por status' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Consultas por médico')).toBeInTheDocument();
    expect(screen.getByText('Médicos por especialidade')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Pacientes com consultas agendadas' }),
    ).toBeInTheDocument();
    expect(mockedAppointmentsByStatus).toHaveBeenCalledOnce();
    expect(mockedAppointmentsByDoctor).toHaveBeenCalledOnce();
    expect(mockedDoctorsBySpecialty).toHaveBeenCalledOnce();
    expect(mockedPatientsWithScheduledAppointments).toHaveBeenCalledOnce();
  });

  it('exibe atalhos permitidos e próximas consultas reais no dashboard', async () => {
    saveAccessToken('existing-token');
    mockedGetCurrentUser.mockResolvedValue(admin);
    mockedListAppointments.mockResolvedValue({
      data: [appointment],
      meta: { totalRecords: 1, currentPage: 1, limit: 5, totalPages: 1 },
    });
    window.history.replaceState({}, '', '/dashboard');

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Olá, Alex Admin' }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Próximas consultas' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('Paciente: Joana Exemplo')).toBeInTheDocument();
    expect(await screen.findByText('Médico: Carlos Médico')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Agendar consulta' })).toHaveAttribute(
      'href',
      '/consultas/nova',
    );
    expect(screen.getAllByRole('link', { name: 'Relatórios' })).toHaveLength(2);
    expect(mockedListAppointments).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'agendada',
        page: 1,
        limit: 5,
        from: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
      }),
    );
  });
});
