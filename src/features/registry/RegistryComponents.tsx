import type { ReactNode } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { getApiErrorMessage } from '../auth/apiErrorMessage';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function PageHeader({
  eyebrow = 'CliniCenter',
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-sm font-medium text-text-secondary">{eyebrow}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-brand-900">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
          {description}
        </p>
      </div>
      {action}
    </header>
  );
}

interface RegistryFieldProps {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
  type?: 'date' | 'email' | 'text';
  maxLength?: number;
  autoComplete?: string;
  inputMode?: 'numeric' | 'text';
}

export function RegistryField({
  id,
  label,
  registration,
  error,
  type = 'text',
  maxLength,
  autoComplete,
  inputMode,
}: RegistryFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-text-primary" htmlFor={id}>
        {label}
      </label>
      <input
        {...registration}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        autoComplete={autoComplete}
        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base text-text-primary outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20 aria-[invalid=true]:border-status-cancelled"
        id={id}
        inputMode={inputMode}
        maxLength={maxLength}
        type={type}
      />
      {error && (
        <p className="text-sm text-status-cancelled" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface RegistryTextareaProps {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
}

export function RegistryTextarea({
  id,
  label,
  registration,
  error,
}: RegistryTextareaProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-text-primary" htmlFor={id}>
        {label}
      </label>
      <textarea
        {...registration}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        className="min-h-28 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base text-text-primary outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20 aria-[invalid=true]:border-status-cancelled"
        id={id}
        rows={4}
      />
      {error && (
        <p className="text-sm text-status-cancelled" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function RegistrySelect({
  id,
  label,
  registration,
  error,
  children,
}: RegistryFieldProps & { children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-text-primary" htmlFor={id}>
        {label}
      </label>
      <select
        {...registration}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base text-text-primary outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20 aria-[invalid=true]:border-status-cancelled"
        id={id}
      >
        {children}
      </select>
      {error && (
        <p className="text-sm text-status-cancelled" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  onChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  totalRecords,
  onChange,
}: PaginationProps) {
  if (totalRecords === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Paginação"
      className="mt-5 flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-text-secondary">
        Página {currentPage} de {Math.max(totalPages, 1)} · {totalRecords}{' '}
        {totalRecords === 1 ? 'registro' : 'registros'}
      </p>
      <div className="flex gap-2">
        <button
          className="min-h-10 rounded-lg border border-border px-4 text-sm font-medium text-text-primary hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50"
          disabled={currentPage <= 1}
          onClick={() => onChange(currentPage - 1)}
          type="button"
        >
          Anterior
        </button>
        <button
          className="min-h-10 rounded-lg border border-border px-4 text-sm font-medium text-text-primary hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50"
          disabled={currentPage >= totalPages}
          onClick={() => onChange(currentPage + 1)}
          type="button"
        >
          Próxima
        </button>
      </div>
    </nav>
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <p
      aria-busy="true"
      className="rounded-xl border border-border bg-surface p-6 text-sm text-text-secondary"
      role="status"
    >
      Carregando {label}...
    </p>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-text-secondary">
      {children}
    </p>
  );
}

export function RequestError({
  error,
  fallback,
}: {
  error: unknown;
  fallback: string;
}) {
  return (
    <p
      className="rounded-lg border border-status-cancelled/30 bg-status-cancelled/5 p-4 text-sm text-status-cancelled"
      role="alert"
    >
      {getApiErrorMessage(error, fallback)}
    </p>
  );
}

export function FormActions({
  isSubmitting,
  onCancel,
  submitLabel,
}: {
  isSubmitting: boolean;
  onCancel: () => void;
  submitLabel: string;
}) {
  return (
    <div className="flex flex-wrap gap-3 border-t border-border pt-5">
      <button
        className="min-h-11 rounded-lg bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? 'Salvando...' : submitLabel}
      </button>
      <button
        className="min-h-11 rounded-lg border border-border px-5 py-3 text-sm font-semibold text-text-primary hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        onClick={onCancel}
        type="button"
      >
        Cancelar
      </button>
    </div>
  );
}

export const primaryActionClass =
  'inline-flex min-h-11 items-center justify-center rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

export const secondaryActionClass =
  'inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text-primary hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

export const dangerActionClass =
  'inline-flex min-h-10 items-center justify-center rounded-lg border border-status-cancelled/40 bg-surface px-3 py-2 text-sm font-medium text-status-cancelled hover:bg-status-cancelled/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50';
