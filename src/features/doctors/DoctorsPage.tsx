import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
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
import { listDoctors, listSpecialties } from '../registry/registryApi';

const PAGE_SIZE = 10;

export function DoctorsPage() {
  const { user } = useAuth();
  const [nameInput, setNameInput] = useState('');
  const [name, setName] = useState('');
  const [specialtyIdInput, setSpecialtyIdInput] = useState('');
  const [specialtyId, setSpecialtyId] = useState('');
  const [page, setPage] = useState(1);
  const specialtiesQuery = useQuery({
    queryKey: ['specialties', { page: 1, limit: 100 }],
    queryFn: () => listSpecialties({ page: 1, limit: 100 }),
  });
  const doctorsQuery = useQuery({
    queryKey: ['doctors', { page, name, specialtyId }],
    queryFn: () =>
      listDoctors({
        page,
        limit: PAGE_SIZE,
        ...(name ? { name } : {}),
        ...(specialtyId ? { specialtyId } : {}),
      }),
    placeholderData: keepPreviousData,
  });

  function submitSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setPage(1);
    setName(nameInput.trim());
    setSpecialtyId(specialtyIdInput);
  }

  function clearSearch(): void {
    setNameInput('');
    setName('');
    setSpecialtyIdInput('');
    setSpecialtyId('');
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          user?.role === 'ADMIN' ? (
            <Link className={primaryActionClass} to="/medicos/novo">
              Cadastrar médico
            </Link>
          ) : undefined
        }
        description="Consulte médicos e filtre pelo nome ou especialidade."
        title="Médicos"
      />

      <form
        className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-[1fr_1fr_auto]"
        onSubmit={submitSearch}
      >
        <div className="space-y-1.5">
          <label className="block text-sm font-medium" htmlFor="doctor-search">
            Buscar por nome
          </label>
          <input
            className="min-h-11 w-full rounded-lg border border-border px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20"
            id="doctor-search"
            onChange={(event) => setNameInput(event.target.value)}
            value={nameInput}
          />
        </div>
        <div className="space-y-1.5">
          <label
            className="block text-sm font-medium"
            htmlFor="doctor-specialty-filter"
          >
            Especialidade
          </label>
          <select
            className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20"
            id="doctor-specialty-filter"
            onChange={(event) => setSpecialtyIdInput(event.target.value)}
            value={specialtyIdInput}
          >
            <option value="">Todas as especialidades</option>
            {(specialtiesQuery.data?.data ?? []).map((specialty) => (
              <option key={specialty.id} value={specialty.id}>
                {specialty.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button className={primaryActionClass} type="submit">
            Buscar
          </button>
          {(name || specialtyId) && (
            <button
              className={secondaryActionClass}
              onClick={clearSearch}
              type="button"
            >
              Limpar
            </button>
          )}
        </div>
      </form>

      {specialtiesQuery.isError && (
        <RequestError
          error={specialtiesQuery.error}
          fallback="Não foi possível carregar as especialidades para o filtro."
        />
      )}
      {doctorsQuery.isPending && <LoadingState label="médicos" />}
      {doctorsQuery.isError && (
        <RequestError
          error={doctorsQuery.error}
          fallback="Não foi possível carregar os médicos."
        />
      )}
      {doctorsQuery.data && (
        <>
          {doctorsQuery.data.data.length === 0 ? (
            <EmptyState>
              {name || specialtyId
                ? 'Nenhum médico encontrado para estes filtros.'
                : 'Ainda não há médicos cadastrados.'}
            </EmptyState>
          ) : (
            <ul className="grid gap-3" aria-label="Lista de médicos">
              {doctorsQuery.data.data.map((doctor) => (
                <li
                  className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
                  key={doctor.id}
                >
                  <article className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-brand-900">
                        {doctor.name}
                      </h2>
                      <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm text-text-secondary sm:grid-cols-2">
                        <div>
                          <dt className="inline">CRM: </dt>
                          <dd className="inline">{doctor.crm}</dd>
                        </div>
                        <div>
                          <dt className="inline">Especialidade: </dt>
                          <dd className="inline">
                            {doctor.specialty?.name ?? 'Não informada'}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="inline">E-mail: </dt>
                          <dd className="break-all inline">{doctor.email}</dd>
                        </div>
                      </dl>
                    </div>
                    <Link
                      aria-label={`Consultar médico ${doctor.name}`}
                      className={`${secondaryActionClass} shrink-0`}
                      to={`/medicos/${doctor.id}`}
                    >
                      Consultar
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          )}
          <Pagination
            currentPage={doctorsQuery.data.meta.currentPage}
            onChange={setPage}
            totalPages={doctorsQuery.data.meta.totalPages}
            totalRecords={doctorsQuery.data.meta.totalRecords}
          />
        </>
      )}
    </div>
  );
}
