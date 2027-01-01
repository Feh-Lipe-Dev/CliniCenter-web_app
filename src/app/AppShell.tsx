import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../features/auth/authContext';
import type { UserRole } from '../features/auth/types';

const roleLabels = {
  ADMIN: 'Administrador',
  ATENDENTE: 'Atendente',
} as const;

const navigationItems: Array<{
  to: string;
  label: string;
  role?: UserRole;
}> = [
  { to: '/dashboard', label: 'Visão geral' },
  { to: '/perfil', label: 'Meu perfil' },
  { to: '/consultas', label: 'Consultas' },
  { to: '/pacientes', label: 'Pacientes' },
  { to: '/medicos', label: 'Médicos' },
  { to: '/especialidades', label: 'Especialidades' },
  { to: '/relatorios', label: 'Relatórios', role: 'ADMIN' },
];

export function AppShell() {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const availableItems = navigationItems.filter(
    (item) => !item.role || item.role === user.role,
  );

  function handleSignOut(): void {
    signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas text-text-primary md:flex">
      <aside className="hidden w-60 shrink-0 border-r border-border bg-brand-900 text-white md:fixed md:inset-y-0 md:flex md:flex-col">
        <Link
          aria-label="CliniCenter, visão geral"
          className="px-6 py-7 text-xl font-bold tracking-tight"
          to="/dashboard"
        >
          Clini<span className="text-brand-500">Center</span>
        </Link>
        <nav aria-label="Navegação principal" className="px-3">
          <NavigationItems items={availableItems} variant="desktop" />
        </nav>
        <div className="mt-auto border-t border-white/15 px-6 py-5">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="mt-1 text-xs text-white/70">{roleLabels[user.role]}</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1 md:pl-60">
        <header className="flex min-h-16 items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-8">
          <Link
            aria-label="CliniCenter, visão geral"
            className="text-lg font-bold tracking-tight text-brand-900 md:hidden"
            to="/dashboard"
          >
            Clini<span className="text-brand-700">Center</span>
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-56 truncate text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-text-secondary">{roleLabels[user.role]}</p>
            </div>
            <button
              className="min-h-10 rounded-lg border border-border px-3 text-sm font-medium text-text-primary hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              onClick={handleSignOut}
              type="button"
            >
              Sair
            </button>
          </div>
        </header>
        <nav
          aria-label="Navegação principal"
          className="overflow-x-auto border-b border-border bg-surface px-3 py-2 md:hidden"
        >
          <NavigationItems items={availableItems} variant="mobile" />
        </nav>
        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

interface NavigationItemsProps {
  items: Array<{ to: string; label: string; role?: UserRole }>;
  variant: 'desktop' | 'mobile';
}

function NavigationItems({ items, variant }: NavigationItemsProps) {
  const isMobile = variant === 'mobile';

  return (
    <ul className={isMobile ? 'flex w-max min-w-full gap-1' : 'flex flex-col gap-1'}>
      {items.map((item) => (
        <li className={isMobile ? 'shrink-0' : 'w-full'} key={item.to}>
          <NavLink
            className={({ isActive }) =>
              [
                'block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                isMobile && 'whitespace-nowrap',
                isActive
                  ? 'bg-brand-700 text-white'
                  : isMobile
                    ? 'text-text-secondary hover:bg-canvas hover:text-brand-900'
                    : 'text-white/80 hover:bg-white/10 hover:text-white',
              ]
                .filter(Boolean)
                .join(' ')
            }
            to={item.to}
          >
            {item.label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
