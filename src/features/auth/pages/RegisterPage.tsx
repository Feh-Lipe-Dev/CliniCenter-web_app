import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { AuthField } from '../AuthField';
import { AuthPageFrame } from '../AuthPageFrame';
import { getApiErrorMessage } from '../apiErrorMessage';
import { registerSchema, type RegisterFormValues } from '../authSchemas';
import { useAuth } from '../authContext';

export function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [requestError, setRequestError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterFormValues): Promise<void> {
    setRequestError(null);

    try {
      await signUp(values);
      navigate('/login?cadastro=sucesso', { replace: true });
    } catch (error) {
      setRequestError(
        getApiErrorMessage(
          error,
          'Não foi possível concluir o cadastro. Tente novamente.',
        ),
      );
    }
  }

  return (
    <AuthPageFrame
      description="Crie seu acesso de atendente. O perfil é definido pela API."
      title="Criar conta"
    >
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
          autoComplete="name"
          error={errors.name?.message}
          id="name"
          label="Nome"
          maxLength={50}
          registration={register('name')}
        />
        <AuthField
          autoComplete="email"
          error={errors.email?.message}
          id="email"
          label="E-mail"
          registration={register('email')}
          type="email"
        />
        <AuthField
          autoComplete="new-password"
          error={errors.password?.message}
          id="password"
          label="Senha"
          maxLength={72}
          registration={register('password')}
          type="password"
        />
        <button
          className="min-h-11 w-full rounded-lg bg-brand-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Cadastrando...' : 'Criar conta'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-text-secondary">
        Já tem acesso?{' '}
        <Link
          className="font-semibold text-brand-700 underline decoration-transparent underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-focus"
          to="/login"
        >
          Entrar
        </Link>
      </p>
    </AuthPageFrame>
  );
}
