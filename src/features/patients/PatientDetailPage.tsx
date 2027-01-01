import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '../auth/authContext';
import {
  dangerActionClass,
  EmptyState,
  LoadingState,
  PageHeader,
  RequestError,
  secondaryActionClass,
} from '../registry/RegistryComponents';
import { deletePatient, getPatient } from '../registry/registryApi';

function formatBirthDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

export function PatientDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteError, setDeleteError] = useState<unknown>(null);
  const patientQuery = useQuery({
    queryKey: ['patients', 'detail', id],
    queryFn: () => getPatient(id),
    enabled: Boolean(id),
  });
  const deleteMutation = useMutation({
    mutationFn: () => deletePatient(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['patients'] });
      navigate('/pacientes', { replace: true });
    },
    onError: setDeleteError,
  });
  const patient = patientQuery.data;

  function handleDelete(): void {
    if (
      patient &&
      window.confirm(
        `Excluir o cadastro de ${patient.name}? Esta ação não pode ser desfeita.`,
      )
    ) {
      setDeleteError(null);
      deleteMutation.mutate();
    }
  }

  if (patientQuery.isPending) {
    return <LoadingState label="dados do paciente" />;
  }

  if (patientQuery.isError) {
    return (
      <div className="space-y-5">
        <PageHeader description="Consulte os dados do cadastro." title="Paciente" />
        <RequestError
          error={patientQuery.error}
          fallback="Não foi possível carregar este paciente."
        />
        <Link className={secondaryActionClass} to="/pacientes">
          Voltar para pacientes
        </Link>
      </div>
    );
  }

  if (!patient) {
    return <EmptyState>Paciente não encontrado.</EmptyState>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <div className="flex flex-wrap gap-2">
            <Link className={secondaryActionClass} to="/pacientes">
              Voltar
            </Link>
            <Link
              className={secondaryActionClass}
              to={`/pacientes/${patient.id}/editar`}
            >
              Editar
            </Link>
            {user?.role === 'ADMIN' && (
              <button
                className={dangerActionClass}
                disabled={deleteMutation.isPending}
                onClick={handleDelete}
                type="button"
              >
                {deleteMutation.isPending ? 'Excluindo...' : 'Excluir'}
              </button>
            )}
          </div>
        }
        description="Dados do cadastro do paciente."
        title={patient.name}
      />
      {deleteError !== null && (
        <RequestError
          error={deleteError}
          fallback="Não foi possível excluir o paciente. Verifique se há consultas vinculadas."
        />
      )}
      <dl className="divide-y divide-border rounded-xl border border-border bg-surface px-5 shadow-sm sm:px-6">
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">CPF</dt>
          <dd className="text-sm font-medium text-text-primary">{patient.cpf}</dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">Nascimento</dt>
          <dd className="text-sm font-medium text-text-primary">
            {formatBirthDate(patient.birthDate)}
          </dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">E-mail</dt>
          <dd className="break-all text-sm font-medium text-text-primary">
            {patient.email}
          </dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">Telefone</dt>
          <dd className="text-sm font-medium text-text-primary">
            {patient.phone || 'Não informado'}
          </dd>
        </div>
      </dl>
    </div>
  );
}
