import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { getApiErrorMessage } from '../auth/apiErrorMessage';
import { useAuth } from '../auth/authContext';
import {
  EmptyState,
  LoadingState,
  PageHeader,
  Pagination,
  RequestError,
  primaryActionClass,
  secondaryActionClass,
} from '../registry/RegistryComponents';
import { RecordSearchField } from './RecordSearchField';
import {
  cancelAppointment,
  completeAppointment,
  listAppointments,
  type Appointment,
  type AppointmentListParams,
  type AppointmentStatus,
} from './appointmentsApi';

const PAGE_SIZE = 10;

const statusLabels: Record<AppointmentStatus, string> = {
  agendada: 'Agendada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
};

const statusClasses: Record<AppointmentStatus, string> = {
  agendada: 'bg-status-scheduled/10 text-status-scheduled',
  realizada: 'bg-status-completed/10 text-status-completed',
  cancelada: 'bg-status-cancelled/10 text-status-cancelled',
};

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

interface AppointmentFilters {
  from: string;
  to: string;
  status: string;
  doctorId: string;
  patientId: string;
}

const emptyFilters: AppointmentFilters = {
  from: '',
  to: '',
  status: '',
  doctorId: '',
  patientId: '',
};

function getLocalDayBound(value: string, endOfDay: boolean): string {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(
    year,
    month - 1,
    day,
    endOfDay ? 23 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 999 : 0,
  );
  return date.toISOString();
}

export function AppointmentsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [dateRangeError, setDateRangeError] = useState<string | null>(null);
  const appointmentParams: AppointmentListParams = {
    page,
    limit: PAGE_SIZE,
    ...(filters.from ? { from: getLocalDayBound(filters.from, false) } : {}),
    ...(filters.to ? { to: getLocalDayBound(filters.to, true) } : {}),
    ...(filters.status ? { status: filters.status as AppointmentStatus } : {}),
    ...(filters.doctorId ? { doctorId: filters.doctorId } : {}),
    ...(filters.patientId ? { patientId: filters.patientId } : {}),
  };
  const appointmentsQuery = useQuery({
    queryKey: ['appointments', appointmentParams],
    queryFn: () => listAppointments(appointmentParams),
    placeholderData: keepPreviousData,
    enabled: !dateRangeError,
  });
  const showScheduledMessage = searchParams.get('agendada') === 'sucesso';

  function updateFilter<K extends keyof AppointmentFilters>(
    key: K,
    value: AppointmentFilters[K],
  ): void {
    const updatedFilters = { ...filters, [key]: value };

    if (
      updatedFilters.from &&
      updatedFilters.to &&
      updatedFilters.from > updatedFilters.to
    ) {
      setDateRangeError('A data inicial não pode ser posterior à data final.');
    } else {
      setDateRangeError(null);
    }

    setPage(1);
    setFilters(updatedFilters);
  }

  function clearFilters(): void {
    setFilters(emptyFilters);
    setPage(1);
    setDateRangeError(null);
  }

  function dismissScheduledMessage(): void {
    searchParams.delete('agendada');
    setSearchParams(searchParams, { replace: true });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link className={primaryActionClass} to="/consultas/nova">
            Agendar consulta
          </Link>
        }
        description="Consulte a agenda e atualize o status das consultas agendadas."
        title="Consultas"
      />

      {showScheduledMessage && (
        <p
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-status-completed/30 bg-status-completed/10 p-4 text-sm text-status-completed"
          role="status"
        >
          Consulta agendada com sucesso.
          <button
            className="min-h-9 rounded px-2 font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
            onClick={dismissScheduledMessage}
            type="button"
          >
            Fechar
          </button>
        </p>
      )}

      <section
        aria-label="Filtros de consultas"
        className="grid gap-4 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <div className="space-y-1.5">
          <label className="block text-sm font-medium" htmlFor="appointments-from">
            De
          </label>
          <input
            className="min-h-11 w-full rounded-lg border border-border px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20"
            id="appointments-from"
            onChange={(event) => updateFilter('from', event.target.value)}
            type="date"
            value={filters.from}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium" htmlFor="appointments-to">
            Até
          </label>
          <input
            className="min-h-11 w-full rounded-lg border border-border px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20"
            id="appointments-to"
            onChange={(event) => updateFilter('to', event.target.value)}
            type="date"
            value={filters.to}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium" htmlFor="appointments-status">
            Status
          </label>
          <select
            className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20"
            id="appointments-status"
            onChange={(event) => updateFilter('status', event.target.value)}
            value={filters.status}
          >
            <option value="">Todos os status</option>
            <option value="agendada">Agendada</option>
            <option value="realizada">Realizada</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>
        <RecordSearchField
          onChange={(doctorId) => updateFilter('doctorId', doctorId)}
          type="doctor"
          value={filters.doctorId}
        />
        <RecordSearchField
          onChange={(patientId) => updateFilter('patientId', patientId)}
          type="patient"
          value={filters.patientId}
        />
        <div className="flex items-end">
          <button
            className={secondaryActionClass}
            disabled={Object.values(filters).every((value) => !value)}
            onClick={clearFilters}
            type="button"
          >
            Limpar filtros
          </button>
        </div>
        {dateRangeError && (
          <p
            className="text-sm text-status-cancelled sm:col-span-2 xl:col-span-3"
            role="alert"
          >
            {dateRangeError}
          </p>
        )}
      </section>

      {!dateRangeError && appointmentsQuery.isPending && (
        <LoadingState label="consultas" />
      )}
      {!dateRangeError && appointmentsQuery.isError && (
        <RequestError
          error={appointmentsQuery.error}
          fallback="Não foi possível carregar as consultas."
        />
      )}
      {!dateRangeError && appointmentsQuery.data && (
        <>
          {appointmentsQuery.data.data.length === 0 ? (
            <EmptyState>Não há consultas para os filtros selecionados.</EmptyState>
          ) : (
            <ul aria-label="Lista de consultas" className="grid gap-3">
              {appointmentsQuery.data.data.map((appointment) => (
                <AppointmentCard
                  appointment={appointment}
                  canManage={Boolean(user)}
                  key={appointment.id}
                />
              ))}
            </ul>
          )}
          <Pagination
            currentPage={appointmentsQuery.data.meta.currentPage}
            onChange={setPage}
            totalPages={appointmentsQuery.data.meta.totalPages}
            totalRecords={appointmentsQuery.data.meta.totalRecords}
          />
        </>
      )}
    </div>
  );
}

function AppointmentCard({
  appointment,
  canManage,
}: {
  appointment: Appointment;
  canManage: boolean;
}) {
  const queryClient = useQueryClient();
  const [isCompleting, setIsCompleting] = useState(false);
  const [observations, setObservations] = useState('');
  const [actionError, setActionError] = useState<unknown>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const completeMutation = useMutation({
    mutationFn: () =>
      completeAppointment(appointment.id, observations.trim() || undefined),
    onSuccess: async () => {
      setIsCompleting(false);
      setActionMessage('Atendimento registrado.');
      await queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: setActionError,
  });
  const cancelMutation = useMutation({
    mutationFn: () => cancelAppointment(appointment.id),
    onSuccess: async () => {
      setActionMessage('Consulta cancelada.');
      await queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: setActionError,
  });
  const canUpdate = canManage && appointment.status === 'agendada';

  function confirmCancellation(): void {
    if (
      window.confirm(
        `Cancelar a consulta de ${appointment.patient.name} em ${formatDateTime(appointment.dateTime)}?`,
      )
    ) {
      setActionError(null);
      setActionMessage(null);
      cancelMutation.mutate();
    }
  }

  return (
    <li className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <article className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-brand-900">
              {formatDateTime(appointment.dateTime)}
            </p>
            <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm text-text-secondary sm:grid-cols-2">
              <div>
                <dt className="inline">Paciente: </dt>
                <dd className="inline">{appointment.patient.name}</dd>
              </div>
              <div>
                <dt className="inline">Médico: </dt>
                <dd className="inline">{appointment.doctor.name}</dd>
              </div>
              {appointment.doctor.specialty?.name && (
                <div>
                  <dt className="inline">Especialidade: </dt>
                  <dd className="inline">{appointment.doctor.specialty.name}</dd>
                </div>
              )}
            </dl>
          </div>
          <span
            className={`inline-flex min-h-7 items-center self-start rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[appointment.status]}`}
          >
            {statusLabels[appointment.status]}
          </span>
        </div>

        {appointment.observations && (
          <p className="border-t border-border pt-3 text-sm leading-6 text-text-secondary">
            <span className="font-medium text-text-primary">Observações: </span>
            {appointment.observations}
          </p>
        )}

        {actionMessage && (
          <p className="text-sm text-status-completed" role="status">
            {actionMessage}
          </p>
        )}
        {actionError !== null && (
          <p
            className="rounded-lg border border-status-cancelled/30 bg-status-cancelled/5 p-3 text-sm text-status-cancelled"
            role="alert"
          >
            {getApiErrorMessage(actionError, 'Não foi possível atualizar a consulta.')}
          </p>
        )}

        {canUpdate && (
          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            {!isCompleting ? (
              <button
                className={secondaryActionClass}
                onClick={() => {
                  setActionError(null);
                  setIsCompleting(true);
                }}
                type="button"
              >
                Registrar atendimento
              </button>
            ) : (
              <form
                className="w-full space-y-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  setActionError(null);
                  completeMutation.mutate();
                }}
              >
                <label
                  className="block text-sm font-medium text-text-primary"
                  htmlFor={`observations-${appointment.id}`}
                >
                  Observações (opcional)
                </label>
                <textarea
                  className="min-h-24 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20"
                  id={`observations-${appointment.id}`}
                  onChange={(event) => setObservations(event.target.value)}
                  value={observations}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    className={primaryActionClass}
                    disabled={completeMutation.isPending}
                    type="submit"
                  >
                    {completeMutation.isPending
                      ? 'Salvando...'
                      : 'Confirmar atendimento'}
                  </button>
                  <button
                    className={secondaryActionClass}
                    onClick={() => setIsCompleting(false)}
                    type="button"
                  >
                    Voltar
                  </button>
                </div>
              </form>
            )}
            {!isCompleting && (
              <button
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-status-cancelled/40 bg-surface px-3 py-2 text-sm font-medium text-status-cancelled hover:bg-status-cancelled/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50"
                disabled={cancelMutation.isPending}
                onClick={confirmCancellation}
                type="button"
              >
                {cancelMutation.isPending ? 'Cancelando...' : 'Cancelar consulta'}
              </button>
            )}
          </div>
        )}
      </article>
    </li>
  );
}
