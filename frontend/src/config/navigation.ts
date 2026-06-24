import { UserRole } from '@/shared/types/auth';

export interface NavItem {
  to: string;
  label: string;
  end?: boolean;
  roles?: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Inicio', end: true },
  {
    to: '/clientes',
    label: 'Clientes',
    roles: [UserRole.ADMINISTRADOR],
  },
  {
    to: '/proyectos',
    label: 'Proyectos',
    roles: [UserRole.ADMINISTRADOR],
  },
  {
    to: '/usuarios',
    label: 'Usuarios',
    roles: [UserRole.ADMINISTRADOR],
  },
  {
    to: '/catalogos',
    label: 'Catálogos',
    roles: [UserRole.ADMINISTRADOR],
  },
  {
    to: '/bitacora',
    label: 'Bitácora',
    roles: [UserRole.ADMINISTRADOR],
  },
  {
    to: '/muestreos-concreto',
    label: 'Muestreos concreto',
    roles: [UserRole.ADMINISTRADOR, UserRole.TECNICO],
  },
];

export function getNavItemsForRole(role: UserRole): NavItem[] {
  return NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(role),
  );
}
