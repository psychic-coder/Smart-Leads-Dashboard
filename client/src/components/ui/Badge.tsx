import React from 'react';
import { LeadStatus, LeadSource } from '../../types';

type BadgeVariant = LeadStatus | LeadSource | 'admin' | 'sales';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantMap: Record<BadgeVariant, string> = {
  New: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Contacted: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  Qualified: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  Lost: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Website: 'bg-gray-100 text-gray-700 dark:bg-gray-700/60 dark:text-gray-300',
  Instagram: 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-300',
  Referral: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
  admin: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300',
  sales: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
};

export function Badge({
  variant,
  children,
  className = '',
}: BadgeProps): React.JSX.Element {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
        ${variantMap[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
