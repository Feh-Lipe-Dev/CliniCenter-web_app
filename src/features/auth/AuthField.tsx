import { useState } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

interface AuthFieldProps {
  id: string;
  label: string;
  type?: 'email' | 'password' | 'text';
  autoComplete: string;
  registration: UseFormRegisterReturn;
  error?: string;
  maxLength?: number;
}

export function AuthField({
  id,
  label,
  type = 'text',
  autoComplete,
  registration,
  error,
  maxLength,
}: AuthFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-text-primary" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <input
          {...registration}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={Boolean(error)}
          autoComplete={autoComplete}
          className={`min-h-11 w-full rounded-lg border border-border bg-surface py-2 text-base text-text-primary outline-none transition focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-brand-700/20 aria-[invalid=true]:border-status-cancelled ${isPassword ? 'pl-3 pr-20' : 'px-3'}`}
          id={id}
          maxLength={maxLength}
          type={isPassword && isPasswordVisible ? 'text' : type}
        />
        {isPassword && (
          <button
            aria-label={isPasswordVisible ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={isPasswordVisible}
            className="absolute inset-y-0 right-0 min-w-11 rounded-r-lg px-3 text-sm font-medium text-brand-700 hover:text-brand-900 focus-visible:outline-2 focus-visible:outline-focus"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            type="button"
          >
            {isPasswordVisible ? 'Ocultar' : 'Mostrar'}
          </button>
        )}
      </div>
      {error && (
        <p className="text-sm text-status-cancelled" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
