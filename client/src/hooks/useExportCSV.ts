import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { exportLeadsApi } from '../api/leads.api';
import { LeadFilters } from '../types';
import toast from 'react-hot-toast';

export function useExportCSV() {
  const [isExporting, setIsExporting] = useState(false);
  const [searchParams] = useSearchParams();

  const exportCSV = async (): Promise<void> => {
    setIsExporting(true);
    try {
      const filters: Omit<LeadFilters, 'page' | 'limit'> = {
        status: (searchParams.get('status') as LeadFilters['status']) || undefined,
        source: (searchParams.get('source') as LeadFilters['source']) || undefined,
        search: searchParams.get('search') || undefined,
        sort: (searchParams.get('sort') as LeadFilters['sort']) || 'latest',
      };

      const blob = await exportLeadsApi(filters);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported successfully');
    } catch {
      toast.error('Failed to export CSV');
    } finally {
      setIsExporting(false);
    }
  };

  return { exportCSV, isExporting };
}
