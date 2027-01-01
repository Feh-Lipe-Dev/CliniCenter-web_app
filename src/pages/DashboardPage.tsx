import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useAuth } from '../features/auth/authContext';
import {
  EmptyState,
  LoadingState,
  RequestError,
  primaryActionClass,
  secondaryActionClass,
} from '../features/registry/RegistryComponents';
import {
  listAppointments,
  type Appointment,
} from '../features/appointments/appointmentsApi';

const UPCOMING_APPOINTMENTS_LIMIT = 5;

const shortcuts = [
  {
    to: '/consultas',
    title: 'Agenda',
    description: 'Consulte e atualize as consultas da clínica.',
  },
  {
    to: '/pacientes',
    title: 'Pacientes',
    description: 'Localize pacientes e mantenha seus cadastros.',
  },
  {
    to: '/medicos',
    title: 'Médicos',
    description: 'Consulte médicos e suas especialidades.',
  },
  {
    to: '/especialidades',
    title: 'Especialidades',
    description: 'Consulte as especialidades cadastradas.',
  },
] as const;

function formatAppointmentDateTime(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function DashboardPage() {
  const { user } = useAuth();
  const appointmentsQuery = useQuery({
    queryKey: ['dashboard', 'upcoming-appointments'],
    queryFn: () =>
      listAppointments({
        from: new Date().toISOString(),
        status: 'agendada',
        page: 1,
        limit: UPCOMING_APPOINTMENTS_LIMIT,
      }),
  });
  const availableShortcuts =
    user?.role === 'ADMIN'
      ? [
          ...shortcuts,
          {
            to: '/relatorios',
            title: 'Relatórios',
            description: 'Acompanhe os dados consolidados da clínica.',
          },
        ]
      : shortcuts;

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="dashboard-title"
        className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8"
      >
        <p className="text-sm font-medium text-text-secondary">CliniCenter</p>
        <h1
          className="mt-1 text-2xl font-semibold tracking-tight text-brand-900 sm:text-3xl"
          id="dashboard-title"
        >
          Olá, {user?.name}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-text-secondary">
          Sua clínica, conectada. Acesse rapidamente a agenda e os cadastros da clínica.
        </p>
        <Link className={`${primaryActionClass} mt-5`} to="/consultas/nova">
          Agendar consulta
        </Link>
      </section>

      <section aria-labelledby="dashboard-shortcuts-title" className="space-y-4">
        <div>
          <h2
            className="text-xl font-semibold text-brand-900"
            id="dashboard-shortcuts-title"
          >
            Acesso rápido
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Atalhos para as principais áreas do sistema.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {availableShortcuts.map((shortcut) => (
            <li key={shortcut.to}>
              <Link
                className="block h-full rounded-xl border border-border bg-surface p-4 shadow-sm transition-colors hover:border-brand-500 hover:bg-brand-700/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:p-5"
                to={shortcut.to}
              >
                <h3 className="font-semibold text-brand-900">{shortcut.title}</h3>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  {shortcut.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dashboard-upcoming-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              className="text-xl font-semibold text-brand-900"
              id="dashboard-upcoming-title"
            >
              Próximas consultas
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Próximas consultas agendadas retornadas pela API.
            </p>
          </div>
          <Link className={secondaryActionClass} to="/consultas">
            Ver agenda
          </Link>
        </div>

        {appointmentsQuery.isPending && <LoadingState label="próximas consultas" />}
        {appointmentsQuery.isError && (
          <RequestError
            error={appointmentsQuery.error}
            fallback="Não foi possível carregar as próximas consultas."
          />
        )}
        {appointmentsQuery.data &&
          (appointmentsQuery.data.data.length === 0 ? (
            <EmptyState>Não há consultas agendadas para o período futuro.</EmptyState>
          ) : (
            <ul aria-label="Próximas consultas" className="grid gap-3">
              {appointmentsQuery.data.data.map((appointment) => (
                <UpcomingAppointmentCard
                  appointment={appointment}
                  key={appointment.id}
                />
              ))}
            </ul>
          ))}
      </section>
    </div>
  );
}

function UpcomingAppointmentCard({ appointment }: { appointment: Appointment }) {
  return (
    <li className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <article className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold text-brand-900">
            {formatAppointmentDateTime(appointment.dateTime)}
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Paciente: {appointment.patient.name}
          </p>
          <p className="mt-1 text-sm text-text-secondary">
            Médico: {appointment.doctor.name}
          </p>
        </div>
        <span className="inline-flex min-h-7 items-center self-start rounded-full bg-status-scheduled/10 px-3 py-1 text-xs font-semibold text-status-scheduled">
          Agendada
        </span>
      </article>
    </li>
  );
}
