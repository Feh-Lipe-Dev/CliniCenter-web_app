import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { listDoctors, listPatients } from '../registry/registryApi';
import type { Doctor, Patient } from '../registry/registryApi';

const OPTION_LIMIT = 100;

interface RecordSearchFieldProps {
  type: 'doctor' | 'patient';
  value: string;
  onChange: (id: string) => void;
  error?: string;
}

export function RecordSearchField({
  type,
  value,
  onChange,
  error,
}: RecordSearchFieldProps) {
  const [search, setSearch] = useState('');
  const skipSearchReset = useRef(false);
  const isDoctor = type === 'doctor';
  const query = useQuery({
    queryKey: ['appointment-option', type, search],
    queryFn: async () => {
      const params = { page: 1, limit: OPTION_LIMIT, name: search.trim() };
      if (isDoctor) {
        return (await listDoctors(params)).data;
      }

      return (await listPatients(params)).data;
    },
    enabled: search.trim().length >= 2,
  });

  useEffect(() => {
    if (!value && !skipSearchReset.current) {
      setSearch('');
    }

    skipSearchReset.current = false;
  }, [value]);

  const label = isDoctor ? 'Médico' : 'Paciente';

  function getOptionLabel(record: Doctor | Patient): string {
    return isDoctor && 'crm' in record
      ? `${record.name} · CRM ${record.crm}`
      : record.name;
  }

  return (
    <div className="space-y-2">
      <label
        className="block text-sm font-medium text-text-primary"
        htmlFor={`${type}-search`}
      >
        {label}
      </label>
      <input
        autoComplete="off"
        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20"
        id={`${type}-search`}
        onChange={(event) => {
          setSearch(event.target.value);
          skipSearchReset.current = Boolean(value);
          onChange('');
        }}
        placeholder={`Digite ao menos 2 caracteres do nome do ${label.toLowerCase()}`}
        type="search"
        value={search}
      />
      {search.trim().length >= 2 && (
        <div className="space-y-1">
          <label
            className="block text-sm font-medium text-text-primary"
            htmlFor={`${type}-selection`}
          >
            Resultados para {label.toLowerCase()}
          </label>
          {query.isPending && (
            <p className="text-sm text-text-secondary" role="status">
              Buscando {label.toLowerCase()}...
            </p>
          )}
          {query.isError && (
            <p className="text-sm text-status-cancelled" role="alert">
              Não foi possível buscar {label.toLowerCase()}. Tente novamente.
            </p>
          )}
          {query.data && query.data.length === 0 && (
            <p className="text-sm text-text-secondary">
              Nenhum {label.toLowerCase()} encontrado.
            </p>
          )}
          {query.data && query.data.length > 0 && (
            <select
              aria-invalid={Boolean(error)}
              className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20"
              id={`${type}-selection`}
              onChange={(event) => onChange(event.target.value)}
              value={value}
            >
              <option value="">
                Selecione {isDoctor ? 'um médico' : 'um paciente'}
              </option>
              {query.data.map((record) => (
                <option key={record.id} value={record.id}>
                  {getOptionLabel(record)}
                </option>
              ))}
            </select>
          )}
        </div>
      )}
      {error && (
        <p className="text-sm text-status-cancelled" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
