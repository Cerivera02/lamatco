import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { GuestRoute, ProtectedRoute, RoleRoute } from '@/components/routing/RouteGuards';
import { DashboardPage } from '@/pages/DashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { ChangePasswordPage } from '@/pages/ChangePasswordPage';
import { ClientsPage } from '@/pages/ClientsPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { UsersPage, TechniciansRedirectPage } from '@/pages/UsersPage';
import { ConcreteSamplingsPage } from '@/pages/ConcreteSamplingsPage';
import { ConcreteSamplingReportPage } from '@/pages/ConcreteSamplingReportPage';
import { AuditLogsPage } from '@/pages/AuditLogsPage';
import { CatalogsPage } from '@/pages/CatalogsPage';
import { SpecimensPage } from '@/pages/SpecimensPage';
import { UserRole } from '@/shared/types/auth';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/cambiar-contrasena" element={<ChangePasswordPage />} />
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />

          <Route element={<RoleRoute allowedRoles={[UserRole.ADMINISTRADOR]} />}>
            <Route path="clientes" element={<ClientsPage />} />
            <Route path="proyectos" element={<ProjectsPage />} />
            <Route path="usuarios" element={<UsersPage />} />
            <Route path="tecnicos" element={<TechniciansRedirectPage />} />
            <Route path="bitacora" element={<AuditLogsPage />} />
            <Route path="catalogos">
              <Route index element={<CatalogsPage />} />
              <Route path="especimen" element={<SpecimensPage catalogSlug="especimen" />} />
            </Route>
          </Route>

          <Route
            element={
              <RoleRoute allowedRoles={[UserRole.ADMINISTRADOR, UserRole.TECNICO]} />
            }
          >
            <Route path="muestreos-concreto">
              <Route index element={<ConcreteSamplingsPage />} />
              <Route path=":samplingId" element={<ConcreteSamplingReportPage />} />
            </Route>
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
