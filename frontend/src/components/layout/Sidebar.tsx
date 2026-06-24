import { NavLink, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ROLE_LABELS } from '@/shared/types/auth';
import { getNavItemsForRole } from '@/config/navigation';

interface SidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  );
}

function NavIcon({ name }: { name: string }) {
  if (name === 'Inicio') return <HomeIcon />;
  if (name === 'Clientes') {
    return (
      <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (name === 'Proyectos') {
    return (
      <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
        <path d="M4 7h16v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" />
        <path d="M4 7l2-3h6l2 3" />
      </svg>
    );
  }
  if (name === 'Usuarios' || name === 'Técnicos') {
    return (
      <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M19 8v6M22 11h-6" />
      </svg>
    );
  }
  if (name === 'Muestreos concreto') {
    return (
      <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
        <path d="M9 11h6M9 15h4M7 3h10l4 4v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2Z" />
      </svg>
    );
  }
  if (name === 'Bitácora') {
    return (
      <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
        <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
      </svg>
    );
  }
  if (name === 'Catálogos') {
    return (
      <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
        <path d="M4 6h16M4 12h10M4 18h16M8 4v16" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
      <path d="M10 7V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2v-2M14 12H4m0 0 3-3m-3 3 3 3" />
    </svg>
  );
}

function ChevronIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
      {collapsed ? (
        <path d="M10 7l5 5-5 5M4 12h11" />
      ) : (
        <path d="M14 7l-5 5 5 5M20 12H9" />
      )}
    </svg>
  );
}

export function Sidebar({
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    onClose();
  }, [location.pathname, onClose]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');

    function handleViewportChange(event: MediaQueryListEvent) {
      if (event.matches) {
        onClose();
      }
    }

    mediaQuery.addEventListener('change', handleViewportChange);
    return () => mediaQuery.removeEventListener('change', handleViewportChange);
  }, [onClose]);

  useEffect(() => {
    function updateBodyScrollLock() {
      const isMobile = window.matchMedia('(max-width: 1023px)').matches;
      document.body.classList.toggle('sidebar-open', isOpen && isMobile);
    }

    updateBodyScrollLock();

    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    mediaQuery.addEventListener('change', updateBodyScrollLock);
    return () => {
      mediaQuery.removeEventListener('change', updateBodyScrollLock);
      document.body.classList.remove('sidebar-open');
    };
  }, [isOpen]);

  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : '?';

  const navItems = user ? getNavItemsForRole(user.role) : [];

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'sidebar-overlay--visible' : ''}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <aside
        className={`sidebar ${isOpen ? 'sidebar--open' : ''} ${isCollapsed ? 'sidebar--collapsed' : ''}`}
        aria-label="Menú principal"
        aria-expanded={!isCollapsed}
      >
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <span className="sidebar__logo">L</span>
            <div className="sidebar__brand-text">
              <strong>Lamatco</strong>
              <span>Sistema de reportes</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar__icon-btn sidebar__toggle"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expandir menú' : 'Minimizar menú'}
            title={isCollapsed ? 'Expandir menú' : 'Minimizar menú'}
          >
            <ChevronIcon collapsed={isCollapsed} />
          </button>

          <button
            type="button"
            className="sidebar__icon-btn sidebar__close"
            onClick={onClose}
            aria-label="Cerrar menú"
          >
            <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <nav className="sidebar__nav">
          <span className="sidebar__nav-label">Menú</span>
          <ul className="sidebar__nav-list">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  title={item.label}
                  className={({ isActive }) =>
                    `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                  }
                >
                  <NavIcon name={item.label} />
                  <span className="sidebar__link-text">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar__footer">
          <div
            className="sidebar__user"
            title={`${user?.firstName ?? ''} ${user?.lastName ?? ''}`}
          >
            <span className="sidebar__avatar">{initials}</span>
            <div className="sidebar__user-info">
              <span>{user?.firstName} {user?.lastName}</span>
              <small>{user ? ROLE_LABELS[user.role] : ''}</small>
            </div>
          </div>

          <button
            type="button"
            className="sidebar__icon-btn sidebar__logout"
            onClick={() => logout()}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogoutIcon />
            <span className="sidebar__logout-text">Cerrar sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
}
