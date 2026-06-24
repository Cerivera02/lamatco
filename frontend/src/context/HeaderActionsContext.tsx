import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface HeaderActionsContextValue {
  actions: ReactNode | null;
  setActions: (actions: ReactNode | null) => void;
}

const HeaderActionsContext = createContext<HeaderActionsContextValue | null>(null);

export function HeaderActionsProvider({ children }: { children: ReactNode }) {
  const [actions, setActionsState] = useState<ReactNode | null>(null);

  const setActions = useCallback((next: ReactNode | null) => {
    setActionsState(next);
  }, []);

  const value = useMemo(
    () => ({
      actions,
      setActions,
    }),
    [actions, setActions],
  );

  return <HeaderActionsContext.Provider value={value}>{children}</HeaderActionsContext.Provider>;
}

function useHeaderActionsContext() {
  const context = useContext(HeaderActionsContext);

  if (!context) {
    throw new Error('useHeaderActions debe usarse dentro de HeaderActionsProvider');
  }

  return context;
}

export function useHeaderActions(actions: ReactNode | null) {
  const { setActions } = useHeaderActionsContext();

  useEffect(() => {
    setActions(actions);
    return () => setActions(null);
  }, [actions, setActions]);
}

export function HeaderActionsSlot() {
  const { actions } = useHeaderActionsContext();

  if (!actions) {
    return null;
  }

  return <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>;
}
