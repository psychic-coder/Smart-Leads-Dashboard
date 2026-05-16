import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from '../../hooks/useDebounce';
import { Select } from '../ui/Select';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Spinner } from '../ui/Spinner';
import { LeadStatus, LeadSource } from '../../types';

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'New', label: 'New' },
  { value: 'Contacted', label: 'Contacted' },
  { value: 'Qualified', label: 'Qualified' },
  { value: 'Lost', label: 'Lost' },
];

const sourceOptions = [
  { value: '', label: 'All Sources' },
  { value: 'Website', label: 'Website' },
  { value: 'Instagram', label: 'Instagram' },
  { value: 'Referral', label: 'Referral' },
];

const sortOptions = [
  { value: 'latest', label: 'Latest First' },
  { value: 'oldest', label: 'Oldest First' },
];

interface LeadFiltersProps {
  isFetching: boolean;
}

export function LeadFilters({ isFetching }: LeadFiltersProps): React.JSX.Element {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = React.useState(searchParams.get('search') ?? '');
  const debouncedSearch = useDebounce(searchInput, 400);

  const currentStatus = searchParams.get('status') ?? '';
  const currentSource = searchParams.get('source') ?? '';
  const currentSort = searchParams.get('sort') ?? 'latest';

  React.useEffect(() => {
    setSearchParams((prev) => {
      const currentSearch = prev.get('search') ?? '';
      if (debouncedSearch === currentSearch) {
        return prev;
      }

      const next = new URLSearchParams(prev);
      if (debouncedSearch) {
        next.set('search', debouncedSearch);
      } else {
        next.delete('search');
      }
      next.set('page', '1');
      return next;
    });
  }, [debouncedSearch, setSearchParams]);

  const updateFilter = (key: string, value: string): void => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      next.set('page', '1');
      return next;
    });
  };

  const clearAll = (): void => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasActiveFilters = currentStatus || currentSource || searchInput;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Input
            placeholder="Search by name or email…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            rightIcon={isFetching ? <Spinner size="sm" /> : undefined}
            aria-label="Search leads"
          />
        </div>
        <Select
          options={statusOptions}
          value={currentStatus}
          onChange={(e) => updateFilter('status', e.target.value)}
          aria-label="Filter by status"
          className="min-w-[150px]"
        />
        <Select
          options={sourceOptions}
          value={currentSource}
          onChange={(e) => updateFilter('source', e.target.value)}
          aria-label="Filter by source"
          className="min-w-[150px]"
        />
        <Select
          options={sortOptions}
          value={currentSort}
          onChange={(e) => updateFilter('sort', e.target.value)}
          aria-label="Sort order"
          className="min-w-[150px]"
        />
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500 dark:text-gray-400">Active filters:</span>
          {currentStatus && (
            <button
              onClick={() => updateFilter('status', '')}
              className="inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 text-xs hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Badge variant={currentStatus as LeadStatus}>{currentStatus}</Badge>
              <span aria-hidden="true">×</span>
            </button>
          )}
          {currentSource && (
            <button
              onClick={() => updateFilter('source', '')}
              className="inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 text-xs hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Badge variant={currentSource as LeadSource}>{currentSource}</Badge>
              <span aria-hidden="true">×</span>
            </button>
          )}
          {searchInput && (
            <span className="rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 text-xs text-gray-700 dark:text-gray-300">
              &quot;{searchInput}&quot;
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={clearAll}>
            Clear all
          </Button>
        </div>
      )}
    </div>
  );
}
