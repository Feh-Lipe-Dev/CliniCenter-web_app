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
import { deleteDoctor, getDoctor } from '../registry/registryApi';

export function DoctorDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteError, setDeleteError] = useState<unknown>(null);
  const doctorQuery = useQuery({
    queryKey: ['doctors', 'detail', id],
    queryFn: () => getDoctor(id),
    enabled: Boolean(id),
  });
  const deleteMutation = useMutation({
    mutationFn: () => deleteDoctor(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['doctors'] });
      navigate('/medicos', { replace: true });
    },
    onError: setDeleteError,
  });
  const doctor = doctorQuery.data;

  function handleDelete(): void {
    if (
      doctor &&
      window.confirm(
        `Excluir o cadastro de ${doctor.name}? Esta ação não pode ser desfeita.`,
      )
    ) {
      setDeleteError(null);
      deleteMutation.mutate();
    }
  }

  if (doctorQuery.isPending) {
    return <LoadingState label="dados do médico" />;
  }

  if (doctorQuery.isError) {
    return (
      <div className="space-y-5">
        <PageHeader description="Consulte os dados do cadastro." title="Médico" />
        <RequestError
          error={doctorQuery.error}
          fallback="Não foi possível carregar este médico."
        />
        <Link className={secondaryActionClass} to="/medicos">
          Voltar para médicos
        </Link>
      </div>
    );
  }

  if (!doctor) {
    return <EmptyState>Médico não encontrado.</EmptyState>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <div className="flex flex-wrap gap-2">
            <Link className={secondaryActionClass} to="/medicos">
              Voltar
            </Link>
            {user?.role === 'ADMIN' && (
              <>
                <Link
                  className={secondaryActionClass}
                  to={`/medicos/${doctor.id}/editar`}
                >
                  Editar
                </Link>
                <button
                  className={dangerActionClass}
                  disabled={deleteMutation.isPending}
                  onClick={handleDelete}
                  type="button"
                >
                  {deleteMutation.isPending ? 'Excluindo...' : 'Excluir'}
                </button>
              </>
            )}
          </div>
        }
        description="Dados do cadastro do médico."
        title={doctor.name}
      />
      {deleteError !== null && (
        <RequestError
          error={deleteError}
          fallback="Não foi possível excluir o médico. Verifique se há consultas vinculadas."
        />
      )}
      <dl className="divide-y divide-border rounded-xl border border-border bg-surface px-5 shadow-sm sm:px-6">
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">CRM</dt>
          <dd className="text-sm font-medium text-text-primary">{doctor.crm}</dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">E-mail</dt>
          <dd className="break-all text-sm font-medium text-text-primary">
            {doctor.email}
          </dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">Telefone</dt>
          <dd className="text-sm font-medium text-text-primary">
            {doctor.phone || 'Não informado'}
          </dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">Especialidade</dt>
          <dd className="text-sm font-medium text-text-primary">
            {doctor.specialty?.name ?? 'Não informada'}
          </dd>
        </div>
      </dl>
    </div>
  );
}
