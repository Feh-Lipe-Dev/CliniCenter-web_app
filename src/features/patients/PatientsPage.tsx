import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import {
  EmptyState,
  LoadingState,
  PageHeader,
  Pagination,
  RequestError,
  primaryActionClass,
  secondaryActionClass,
} from '../registry/RegistryComponents';
import { listPatients } from '../registry/registryApi';

const PAGE_SIZE = 10;

function formatBirthDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

export function PatientsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [name, setName] = useState('');
  const [page, setPage] = useState(1);
  const patientsQuery = useQuery({
    queryKey: ['patients', { page, name }],
    queryFn: () =>
      listPatients({
        page,
        limit: PAGE_SIZE,
        ...(name ? { name } : {}),
      }),
    placeholderData: keepPreviousData,
  });

  function submitSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setPage(1);
    setName(searchInput.trim());
  }

  function clearSearch(): void {
    setSearchInput('');
    setName('');
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link className={primaryActionClass} to="/pacientes/novo">
            Cadastrar paciente
          </Link>
        }
        description="Localize pacientes, consulte seus dados e mantenha o cadastro atualizado."
        title="Pacientes"
      />

      <form
        className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-end"
        onSubmit={submitSearch}
      >
        <div className="flex-1 space-y-1.5">
          <label className="block text-sm font-medium" htmlFor="patient-search">
            Buscar por nome
          </label>
          <input
            className="min-h-11 w-full rounded-lg border border-border px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20"
            id="patient-search"
            onChange={(event) => setSearchInput(event.target.value)}
            value={searchInput}
          />
        </div>
        <div className="flex gap-2">
          <button className={primaryActionClass} type="submit">
            Buscar
          </button>
          {name && (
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

      {patientsQuery.isPending && <LoadingState label="pacientes" />}
      {patientsQuery.isError && (
        <RequestError
          error={patientsQuery.error}
          fallback="Não foi possível carregar os pacientes."
        />
      )}
      {patientsQuery.data && (
        <>
          {patientsQuery.data.data.length === 0 ? (
            <EmptyState>
              {name
                ? 'Nenhum paciente encontrado para esta busca.'
                : 'Ainda não há pacientes cadastrados.'}
            </EmptyState>
          ) : (
            <ul className="grid gap-3" aria-label="Lista de pacientes">
              {patientsQuery.data.data.map((patient) => (
                <li
                  className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
                  key={patient.id}
                >
                  <article className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-brand-900">
                        {patient.name}
                      </h2>
                      <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm text-text-secondary sm:grid-cols-2">
                        <div>
                          <dt className="inline">Nascimento: </dt>
                          <dd className="inline">
                            {formatBirthDate(patient.birthDate)}
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="inline">E-mail: </dt>
                          <dd className="break-all inline">{patient.email}</dd>
                        </div>
                      </dl>
                    </div>
                    <Link
                      aria-label={`Consultar paciente ${patient.name}`}
                      className={`${secondaryActionClass} shrink-0`}
                      to={`/pacientes/${patient.id}`}
                    >
                      Consultar
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          )}
          <Pagination
            currentPage={patientsQuery.data.meta.currentPage}
            onChange={setPage}
            totalPages={patientsQuery.data.meta.totalPages}
            totalRecords={patientsQuery.data.meta.totalRecords}
          />
        </>
      )}
    </div>
  );
}
