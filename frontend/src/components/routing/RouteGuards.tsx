import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/shared/types/auth';

function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-muted">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-border border-t-primary" />
      <p>Cargando sesión...</p>
    </div>
  );
}

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const isChangePasswordRoute = location.pathname === '/cambiar-contrasena';

  if (user?.mustChangePassword && !isChangePasswordRoute) {
    return <Navigate to="/cambiar-contrasena" replace />;
  }

  if (!user?.mustChangePassword && isChangePasswordRoute) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (isLoading) return <LoadingScreen />;

  if (isAuthenticated) {
    if (user?.mustChangePassword) {
      return <Navigate to="/cambiar-contrasena" replace />;
    }
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}

interface AdminRouteProps {
  allowedRoles?: UserRole[];
}

export function RoleRoute({ allowedRoles = [UserRole.ADMINISTRADOR] }: AdminRouteProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingScreen />;

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
