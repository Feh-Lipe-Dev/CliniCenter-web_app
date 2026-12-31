import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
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
import { listSpecialties } from '../registry/registryApi';

const PAGE_SIZE = 10;

export function SpecialtiesPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const specialtiesQuery = useQuery({
    queryKey: ['specialties', { page }],
    queryFn: () => listSpecialties({ page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          user?.role === 'ADMIN' ? (
            <Link className={primaryActionClass} to="/especialidades/novo">
              Cadastrar especialidade
            </Link>
          ) : undefined
        }
        description="Consulte as especialidades cadastradas."
        title="Especialidades"
      />
      <p className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-secondary">
        A API atual não oferece filtro por nome para esta lista.
      </p>
      {specialtiesQuery.isPending && <LoadingState label="especialidades" />}
      {specialtiesQuery.isError && (
        <RequestError
          error={specialtiesQuery.error}
          fallback="Não foi possível carregar as especialidades."
        />
      )}
      {specialtiesQuery.data && (
        <>
          {specialtiesQuery.data.data.length === 0 ? (
            <EmptyState>Ainda não há especialidades cadastradas.</EmptyState>
          ) : (
            <ul className="grid gap-3" aria-label="Lista de especialidades">
              {specialtiesQuery.data.data.map((specialty) => (
                <li
                  className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
                  key={specialty.id}
                >
                  <article className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-brand-900">
                        {specialty.name}
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-text-secondary">
                        {specialty.description || 'Sem descrição.'}
                      </p>
                    </div>
                    <Link
                      aria-label={`Consultar especialidade ${specialty.name}`}
                      className={`${secondaryActionClass} shrink-0`}
                      to={`/especialidades/${specialty.id}`}
                    >
                      Consultar
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          )}
          <Pagination
            currentPage={specialtiesQuery.data.meta.currentPage}
            onChange={setPage}
            totalPages={specialtiesQuery.data.meta.totalPages}
            totalRecords={specialtiesQuery.data.meta.totalRecords}
          />
        </>
      )}
    </div>
  );
}
