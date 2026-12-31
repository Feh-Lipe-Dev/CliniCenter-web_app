import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider } from '../features/auth/AuthProvider';
import { ProfilePage } from '../features/auth/pages/ProfilePage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import {
  RequireAuth,
  RequireGuest,
  RequireRole,
  RootRedirect,
} from '../features/auth/RouteGuards';
import { AppShell } from './AppShell';
import { DashboardPage } from '../pages/DashboardPage';
import { FeaturePlaceholderPage } from '../pages/FeaturePlaceholderPage';

export function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route element={<RequireGuest />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/cadastro" element={<RegisterPage />} />
            </Route>
            <Route element={<RequireAuth />}>
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/perfil" element={<ProfilePage />} />
                <Route
                  path="/consultas"
                  element={<FeaturePlaceholderPage title="Consultas" />}
                />
                <Route
                  path="/pacientes"
                  element={<FeaturePlaceholderPage title="Pacientes" />}
                />
                <Route
                  path="/medicos"
                  element={<FeaturePlaceholderPage title="Médicos" />}
                />
                <Route
                  path="/especialidades"
                  element={<FeaturePlaceholderPage title="Especialidades" />}
                />
                <Route element={<RequireRole allowedRoles={['ADMIN']} />}>
                  <Route
                    path="/relatorios"
                    element={<FeaturePlaceholderPage title="Relatórios" />}
                  />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<Navigate replace to="/" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
