import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface BreadcrumbContextValue {
  tailLabel: string | null;
  setTailLabel: (label: string | null) => void;
}

const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null);

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [tailLabel, setTailLabelState] = useState<string | null>(null);

  const setTailLabel = useCallback((label: string | null) => {
    setTailLabelState(label);
  }, []);

  const value = useMemo(
    () => ({
      tailLabel,
      setTailLabel,
    }),
    [tailLabel, setTailLabel],
  );

  return <BreadcrumbContext.Provider value={value}>{children}</BreadcrumbContext.Provider>;
}

export function useBreadcrumbContext() {
  const context = useContext(BreadcrumbContext);

  if (!context) {
    throw new Error('useBreadcrumbContext debe usarse dentro de BreadcrumbProvider');
  }

  return context;
}

export function useBreadcrumbTail(label: string | null | undefined) {
  const { setTailLabel } = useBreadcrumbContext();

  useEffect(() => {
    setTailLabel(label ?? null);
    return () => setTailLabel(null);
  }, [label, setTailLabel]);
}
