import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider } from '../features/auth/AuthProvider';
import {
  AuthLoading,
  RequireAuth,
  RequireGuest,
  RequireRole,
  RootRedirect,
} from '../features/auth/RouteGuards';

const AppShell = lazy(() =>
  import('./AppShell').then((module) => ({ default: module.AppShell })),
);
const ProfilePage = lazy(() =>
  import('../features/auth/pages/ProfilePage').then((module) => ({
    default: module.ProfilePage,
  })),
);
const LoginPage = lazy(() =>
  import('../features/auth/pages/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
);
const RegisterPage = lazy(() =>
  import('../features/auth/pages/RegisterPage').then((module) => ({
    default: module.RegisterPage,
  })),
);
const DashboardPage = lazy(() =>
  import('../pages/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
);
const PatientsPage = lazy(() =>
  import('../features/patients/PatientsPage').then((module) => ({
    default: module.PatientsPage,
  })),
);
const PatientDetailPage = lazy(() =>
  import('../features/patients/PatientDetailPage').then((module) => ({
    default: module.PatientDetailPage,
  })),
);
const PatientFormPage = lazy(() =>
  import('../features/patients/PatientFormPage').then((module) => ({
    default: module.PatientFormPage,
  })),
);
const DoctorsPage = lazy(() =>
  import('../features/doctors/DoctorsPage').then((module) => ({
    default: module.DoctorsPage,
  })),
);
const DoctorDetailPage = lazy(() =>
  import('../features/doctors/DoctorDetailPage').then((module) => ({
    default: module.DoctorDetailPage,
  })),
);
const DoctorFormPage = lazy(() =>
  import('../features/doctors/DoctorFormPage').then((module) => ({
    default: module.DoctorFormPage,
  })),
);
const SpecialtiesPage = lazy(() =>
  import('../features/specialties/SpecialtiesPage').then((module) => ({
    default: module.SpecialtiesPage,
  })),
);
const SpecialtyDetailPage = lazy(() =>
  import('../features/specialties/SpecialtyDetailPage').then((module) => ({
    default: module.SpecialtyDetailPage,
  })),
);
const SpecialtyFormPage = lazy(() =>
  import('../features/specialties/SpecialtyFormPage').then((module) => ({
    default: module.SpecialtyFormPage,
  })),
);
const AppointmentsPage = lazy(() =>
  import('../features/appointments/AppointmentsPage').then((module) => ({
    default: module.AppointmentsPage,
  })),
);
const AppointmentFormPage = lazy(() =>
  import('../features/appointments/AppointmentFormPage').then((module) => ({
    default: module.AppointmentFormPage,
  })),
);
const ReportsPage = lazy(() =>
  import('../features/reports/ReportsPage').then((module) => ({
    default: module.ReportsPage,
  })),
);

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
          <Suspense fallback={<AuthLoading />}>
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
                  <Route path="/consultas" element={<AppointmentsPage />} />
                  <Route path="/consultas/nova" element={<AppointmentFormPage />} />
                  <Route path="/pacientes" element={<PatientsPage />} />
                  <Route path="/pacientes/novo" element={<PatientFormPage />} />
                  <Route path="/pacientes/:id" element={<PatientDetailPage />} />
                  <Route path="/pacientes/:id/editar" element={<PatientFormPage />} />
                  <Route path="/medicos" element={<DoctorsPage />} />
                  <Route path="/medicos/:id" element={<DoctorDetailPage />} />
                  <Route path="/especialidades" element={<SpecialtiesPage />} />
                  <Route path="/especialidades/:id" element={<SpecialtyDetailPage />} />
                  <Route element={<RequireRole allowedRoles={['ADMIN']} />}>
                    <Route path="/medicos/novo" element={<DoctorFormPage />} />
                    <Route path="/medicos/:id/editar" element={<DoctorFormPage />} />
                    <Route
                      path="/especialidades/novo"
                      element={<SpecialtyFormPage />}
                    />
                    <Route
                      path="/especialidades/:id/editar"
                      element={<SpecialtyFormPage />}
                    />
                  </Route>
                  <Route element={<RequireRole allowedRoles={['ADMIN']} />}>
                    <Route path="/relatorios" element={<ReportsPage />} />
                  </Route>
                </Route>
              </Route>
              <Route path="*" element={<Navigate replace to="/" />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
