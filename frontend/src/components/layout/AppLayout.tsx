import { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AppBreadcrumb } from '@/components/layout/AppBreadcrumb';
import { Sidebar } from '@/components/layout/Sidebar';
import { BreadcrumbProvider } from '@/context/BreadcrumbContext';
import { HeaderActionsProvider, HeaderActionsSlot } from '@/context/HeaderActionsContext';

const SIDEBAR_COLLAPSED_KEY = 'lamatco_sidebar_collapsed';
const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';

function readCollapsedPreference(): boolean {
  return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
}

function useIsDesktopSidebar(): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches : true,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const update = () => setIsDesktop(mediaQuery.matches);
    update();
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

export function AppLayout() {
  const isDesktopSidebar = useIsDesktopSidebar();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(readCollapsedPreference);

  const openSidebar = useCallback(() => setIsSidebarOpen(true), []);
  const closeSidebar = useCallback(() => setIsSidebarOpen(false), []);

  const toggleSidebarCollapse = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      return next;
    });
  }, []);

  const sidebarCollapsed = isDesktopSidebar && isSidebarCollapsed;

  return (
    <BreadcrumbProvider>
      <HeaderActionsProvider>
        <div
          className={`app-layout ${sidebarCollapsed ? 'app-layout--sidebar-collapsed' : ''}`}
        >
          <Sidebar
            isOpen={isSidebarOpen}
            isCollapsed={sidebarCollapsed}
            onClose={closeSidebar}
            onToggleCollapse={toggleSidebarCollapse}
          />

          <div className="app-shell">
            <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-white/90 px-4 py-3 shadow-card backdrop-blur-md lg:px-6">
              <button
                type="button"
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface text-[var(--brand-text)] lg:hidden"
                onClick={openSidebar}
                aria-label="Abrir menú"
              >
                <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>

              <div className="min-w-0 flex-1">
                <AppBreadcrumb />
              </div>
              <HeaderActionsSlot />
            </header>

            <main className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto p-4 lg:p-6">
              <Outlet />
            </main>
          </div>
        </div>
      </HeaderActionsProvider>
    </BreadcrumbProvider>
  );
}
