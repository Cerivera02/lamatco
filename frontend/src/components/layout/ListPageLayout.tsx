import type { ReactNode } from 'react';

interface ListPageLayoutProps {
  toolbar: ReactNode;
  children: ReactNode;
}

export function ListPageLayout({ toolbar, children }: ListPageLayoutProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <div className="shrink-0">{toolbar}</div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card">
        {children}
      </div>
    </div>
  );
}

interface ListPageStateProps {
  children: ReactNode;
}

export function ListPageState({ children }: ListPageStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
      {children}
    </div>
  );
}
