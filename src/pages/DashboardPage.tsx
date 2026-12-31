import { useAuth } from '../features/auth/authContext';

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <section aria-labelledby="dashboard-title">
      <p className="text-sm font-medium text-text-secondary">CliniCenter</p>
      <h1
        className="mt-1 text-3xl font-semibold tracking-tight text-brand-900"
        id="dashboard-title"
      >
        Olá, {user?.name}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-text-secondary">
        Sua sessão está ativa. A agenda, os cadastros e os relatórios serão adicionados
        nas próximas etapas do projeto.
      </p>
    </section>
  );
}
