import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { EmptyState, PageHeader, RequestError } from '../registry/RegistryComponents';
import type { AppointmentReport } from '../appointments/appointmentsApi';
import {
  getAppointmentsByDoctor,
  getAppointmentsByStatus,
  getDoctorsBySpecialty,
  getPatientsWithScheduledAppointments,
} from '../appointments/appointmentsApi';

const statusLabels = {
  agendada: 'Agendadas',
  realizada: 'Realizadas',
  cancelada: 'Canceladas',
} as const;

export function ReportsPage() {
  const appointmentsByStatus = useQuery({
    queryKey: ['reports', 'appointments-by-status'],
    queryFn: getAppointmentsByStatus,
  });
  const appointmentsByDoctor = useQuery({
    queryKey: ['reports', 'appointments-by-doctor'],
    queryFn: getAppointmentsByDoctor,
  });
  const doctorsBySpecialty = useQuery({
    queryKey: ['reports', 'doctors-by-specialty'],
    queryFn: getDoctorsBySpecialty,
  });
  const patientsWithScheduledAppointments = useQuery({
    queryKey: ['reports', 'patients-with-scheduled-appointments'],
    queryFn: getPatientsWithScheduledAppointments,
  });

  return (
    <div className="space-y-7">
      <PageHeader
        description="Dados retornados pelos relatórios disponíveis na API."
        title="Relatórios"
      />

      <ReportSection
        description="Quantidade de consultas em cada status."
        emptyMessage="A API não retornou dados para este relatório."
        query={appointmentsByStatus}
        title="Consultas por status"
        renderRows={(rows) => (
          <ul aria-label="Consultas por status" className="grid gap-3 sm:grid-cols-3">
            {rows.map((row) => (
              <li
                className="rounded-xl border border-border bg-surface p-5 shadow-sm"
                key={row.status}
              >
                <p className="text-sm text-text-secondary">
                  {statusLabels[row.status]}
                </p>
                <p className="mt-2 text-3xl font-semibold text-brand-900">
                  {row.count}
                </p>
                <p className="text-sm text-text-secondary">
                  {row.count === 1 ? 'consulta' : 'consultas'}
                </p>
              </li>
            ))}
          </ul>
        )}
      />

      <ReportSection
        description="Consultas agrupadas pelo médico."
        emptyMessage="A API não retornou médicos para este relatório."
        query={appointmentsByDoctor}
        title="Consultas por médico"
        renderRows={(rows) => (
          <ul aria-label="Consultas por médico" className="grid gap-3">
            {rows.map((row) => (
              <li
                className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                key={row.doctorId}
              >
                <div>
                  <h3 className="font-semibold text-brand-900">{row.doctorName}</h3>
                  <p className="mt-1 text-sm text-text-secondary">CRM {row.crm}</p>
                </div>
                <p className="text-sm text-text-secondary">
                  <span className="font-semibold text-text-primary">
                    {row.appointmentCount}
                  </span>{' '}
                  {row.appointmentCount === 1 ? 'consulta' : 'consultas'}
                </p>
              </li>
            ))}
          </ul>
        )}
      />

      <ReportSection
        description="Quantidade de médicos em cada especialidade."
        emptyMessage="A API não retornou especialidades para este relatório."
        query={doctorsBySpecialty}
        title="Médicos por especialidade"
        renderRows={(rows) => (
          <ul
            aria-label="Médicos por especialidade"
            className="grid gap-3 sm:grid-cols-2"
          >
            {rows.map((row) => (
              <li
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4 sm:p-5"
                key={row.specialtyId}
              >
                <h3 className="font-semibold text-brand-900">{row.specialtyName}</h3>
                <p className="shrink-0 text-sm text-text-secondary">
                  <span className="font-semibold text-text-primary">
                    {row.doctorCount}
                  </span>{' '}
                  {row.doctorCount === 1 ? 'médico' : 'médicos'}
                </p>
              </li>
            ))}
          </ul>
        )}
      />

      <ReportSection
        description="Pacientes com pelo menos uma consulta agendada."
        emptyMessage="A API não retornou pacientes com consultas agendadas."
        query={patientsWithScheduledAppointments}
        title="Pacientes com consultas agendadas"
        renderRows={(rows) => (
          <ul aria-label="Pacientes com consultas agendadas" className="grid gap-3">
            {rows.map((row) => (
              <li
                className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                key={row.patientId}
              >
                <h3 className="font-semibold text-brand-900">{row.patientName}</h3>
                <p className="text-sm text-text-secondary">
                  <span className="font-semibold text-text-primary">
                    {row.scheduledAppointmentCount}
                  </span>{' '}
                  {row.scheduledAppointmentCount === 1
                    ? 'consulta agendada'
                    : 'consultas agendadas'}
                </p>
              </li>
            ))}
          </ul>
        )}
      />
    </div>
  );
}

interface ReportSectionProps<T> {
  title: string;
  description: string;
  emptyMessage: string;
  query: UseQueryResult<AppointmentReport<T>, Error>;
  renderRows: (rows: T[]) => ReactNode;
}

function ReportSection<T>({
  title,
  description,
  emptyMessage,
  query,
  renderRows,
}: ReportSectionProps<T>) {
  const headingId = `report-${title.toLowerCase().replaceAll(' ', '-')}`;

  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <div>
        <h2 className="text-xl font-semibold text-brand-900" id={headingId}>
          {title}
        </h2>
        <p className="mt-1 text-sm text-text-secondary">{description}</p>
      </div>
      {query.isPending && (
        <p
          aria-busy="true"
          className="rounded-xl border border-border bg-surface p-5 text-sm text-text-secondary"
          role="status"
        >
          Carregando relatório...
        </p>
      )}
      {query.isError && (
        <div className="space-y-3">
          <RequestError
            error={query.error}
            fallback={`Não foi possível carregar: ${title.toLowerCase()}.`}
          />
          <button
            className="min-h-10 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            onClick={() => void query.refetch()}
            type="button"
          >
            Tentar novamente
          </button>
        </div>
      )}
      {query.data &&
        (query.data.data.length === 0 ? (
          <EmptyState>{emptyMessage}</EmptyState>
        ) : (
          renderRows(query.data.data)
        ))}
    </section>
  );
}
