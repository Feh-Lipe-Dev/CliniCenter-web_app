import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { AuthField } from '../AuthField';
import { AuthPageFrame } from '../AuthPageFrame';
import { getApiErrorMessage } from '../apiErrorMessage';
import { loginSchema, type LoginFormValues } from '../authSchemas';
import { useAuth } from '../authContext';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [requestError, setRequestError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginFormValues): Promise<void> {
    setRequestError(null);

    try {
      await signIn(values);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setRequestError(
        getApiErrorMessage(error, 'Não foi possível entrar. Tente novamente.'),
      );
    }
  }

  return (
    <AuthPageFrame
      description="Entre com seu e-mail e senha para acessar o CliniCenter."
      title="Acessar sua conta"
    >
      {searchParams.get('cadastro') === 'sucesso' && (
        <p
          className="mb-5 rounded-lg border border-status-completed/30 bg-status-completed/10 p-3 text-sm text-status-completed"
          role="status"
        >
          Cadastro concluído. Entre com seu e-mail e senha.
        </p>
      )}
      <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
        {requestError && (
          <p
            className="rounded-lg border border-status-cancelled/30 bg-status-cancelled/5 p-3 text-sm text-status-cancelled"
            role="alert"
          >
            {requestError}
          </p>
        )}
        <AuthField
          autoComplete="email"
          error={errors.email?.message}
          id="email"
          label="E-mail"
          registration={register('email')}
          type="email"
        />
        <AuthField
          autoComplete="current-password"
          error={errors.password?.message}
          id="password"
          label="Senha"
          registration={register('password')}
          type="password"
        />
        <button
          className="min-h-11 w-full rounded-lg bg-brand-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-text-secondary">
        Ainda não tem acesso?{' '}
        <Link
          className="font-semibold text-brand-700 underline decoration-transparent underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-focus"
          to="/cadastro"
        >
          Criar conta de atendente
        </Link>
      </p>
    </AuthPageFrame>
  );
}
