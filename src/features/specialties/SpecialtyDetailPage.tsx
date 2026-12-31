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
import { deleteSpecialty, getSpecialty } from '../registry/registryApi';

export function SpecialtyDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteError, setDeleteError] = useState<unknown>(null);
  const specialtyQuery = useQuery({
    queryKey: ['specialties', 'detail', id],
    queryFn: () => getSpecialty(id),
    enabled: Boolean(id),
  });
  const deleteMutation = useMutation({
    mutationFn: () => deleteSpecialty(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['specialties'] });
      navigate('/especialidades', { replace: true });
    },
    onError: setDeleteError,
  });
  const specialty = specialtyQuery.data;

  function handleDelete(): void {
    if (
      specialty &&
      window.confirm(
        `Excluir a especialidade ${specialty.name}? Esta ação não pode ser desfeita.`,
      )
    ) {
      setDeleteError(null);
      deleteMutation.mutate();
    }
  }

  if (specialtyQuery.isPending) {
    return <LoadingState label="dados da especialidade" />;
  }

  if (specialtyQuery.isError) {
    return (
      <div className="space-y-5">
        <PageHeader
          description="Consulte os dados do cadastro."
          title="Especialidade"
        />
        <RequestError
          error={specialtyQuery.error}
          fallback="Não foi possível carregar esta especialidade."
        />
        <Link className={secondaryActionClass} to="/especialidades">
          Voltar para especialidades
        </Link>
      </div>
    );
  }

  if (!specialty) {
    return <EmptyState>Especialidade não encontrada.</EmptyState>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <div className="flex flex-wrap gap-2">
            <Link className={secondaryActionClass} to="/especialidades">
              Voltar
            </Link>
            {user?.role === 'ADMIN' && (
              <>
                <Link
                  className={secondaryActionClass}
                  to={`/especialidades/${specialty.id}/editar`}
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
        description="Dados do cadastro da especialidade."
        title={specialty.name}
      />
      {deleteError !== null && (
        <RequestError
          error={deleteError}
          fallback="Não foi possível excluir a especialidade. Verifique se há médicos vinculados."
        />
      )}
      <dl className="divide-y divide-border rounded-xl border border-border bg-surface px-5 shadow-sm sm:px-6">
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">Nome</dt>
          <dd className="text-sm font-medium text-text-primary">{specialty.name}</dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">Descrição</dt>
          <dd className="whitespace-pre-wrap text-sm font-medium text-text-primary">
            {specialty.description || 'Sem descrição.'}
          </dd>
        </div>
      </dl>
    </div>
  );
}
