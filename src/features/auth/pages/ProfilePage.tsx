import { useAuth } from '../authContext';

const roleLabels = {
  ADMIN: 'Administrador',
  ATENDENTE: 'Atendente',
} as const;

export function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const createdAt = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
  }).format(new Date(user.createdAt));

  return (
    <section aria-labelledby="profile-title" className="max-w-3xl">
      <p className="text-sm font-medium text-text-secondary">Conta</p>
      <h1 className="mt-1 text-3xl font-semibold text-brand-900" id="profile-title">
        Meu perfil
      </h1>
      <dl className="mt-6 divide-y divide-border rounded-xl border border-border bg-surface px-5 shadow-sm sm:px-6">
        <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">Nome</dt>
          <dd className="text-sm font-medium text-text-primary">{user.name}</dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">E-mail</dt>
          <dd className="break-all text-sm font-medium text-text-primary">
            {user.email}
          </dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">Perfil</dt>
          <dd className="text-sm font-medium text-text-primary">
            {roleLabels[user.role]}
          </dd>
        </div>
        <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
          <dt className="text-sm text-text-secondary">Desde</dt>
          <dd className="text-sm font-medium text-text-primary">{createdAt}</dd>
        </div>
      </dl>
    </section>
  );
}
