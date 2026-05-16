import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getLeadsApi } from '../api/leads.api';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';
import { ILead } from '../types';

interface StatCardProps {
  label: string;
  value: number;
  color: string;
}

function StatCard({ label, value, color }: StatCardProps): React.JSX.Element {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 shadow-sm">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{label}</p>
      <p className={`text-3xl font-bold tabular-nums ${color}`}>{value}</p>
    </div>
  );
}

export function DashboardPage(): React.JSX.Element {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['leads-stats'],
    queryFn: () => getLeadsApi({ limit: 1000 }),
  });

  const leads: ILead[] = data?.leads ?? [];

  const stats = {
    total: leads.length,
    new: leads.filter((l) => l.status === 'New').length,
    qualified: leads.filter((l) => l.status === 'Qualified').length,
    lost: leads.filter((l) => l.status === 'Lost').length,
  };

  if (isLoading) {
    return (
      <PageWrapper title="Dashboard">
        <div className="flex justify-center py-16">
          <Spinner size="lg" className="text-teal-600" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Dashboard">
      <div className="mb-6">
        <p className="text-gray-500 dark:text-gray-400">
          Welcome back,{' '}
          <span className="font-semibold text-gray-900 dark:text-gray-100">{user?.name}</span>
          {user?.role === 'admin' ? ' — viewing all leads' : ' — viewing your leads'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-8">
        <StatCard label="Total Leads" value={stats.total} color="text-gray-900 dark:text-gray-100" />
        <StatCard label="New" value={stats.new} color="text-blue-600 dark:text-blue-400" />
        <StatCard label="Qualified" value={stats.qualified} color="text-green-600 dark:text-green-400" />
        <StatCard label="Lost" value={stats.lost} color="text-red-600 dark:text-red-400" />
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5">
        <h2 className="text-base font-semibold mb-4 text-gray-900 dark:text-gray-100">Source Breakdown</h2>
        <div className="flex flex-col gap-3">
          {(['Website', 'Instagram', 'Referral'] as const).map((source) => {
            const count = leads.filter((l) => l.source === source).length;
            const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
            return (
              <div key={source} className="flex items-center gap-3">
                <span className="w-20 text-sm text-gray-500 dark:text-gray-400">{source}</span>
                <div className="flex-1 h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-right text-sm font-medium tabular-nums text-gray-700 dark:text-gray-300">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </PageWrapper>
  );
}
