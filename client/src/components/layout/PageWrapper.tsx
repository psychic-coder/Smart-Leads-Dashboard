import React from 'react';

interface PageWrapperProps {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function PageWrapper({ title, actions, children }: PageWrapperProps): React.JSX.Element {
  return (
    <main className="flex-1 p-4 sm:p-6 overflow-auto">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {children}
      </div>
    </main>
  );
}
