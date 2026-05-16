import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  getLeadsApi,
  createLeadApi,
  updateLeadApi,
  deleteLeadApi,
} from '../api/leads.api';
import { LeadFilters, LeadFormData } from '../types';

export const LEADS_QUERY_KEY = 'leads';

export function useLeads(extraFilters?: Partial<LeadFilters>) {
  const [searchParams] = useSearchParams();

  const filters: LeadFilters = {
    status: (searchParams.get('status') as LeadFilters['status']) || undefined,
    source: (searchParams.get('source') as LeadFilters['source']) || undefined,
    search: searchParams.get('search') || undefined,
    sort: (searchParams.get('sort') as LeadFilters['sort']) || 'latest',
    page: parseInt(searchParams.get('page') || '1', 10),
    limit: 10,
    ...extraFilters,
  };

  return useQuery({
    queryKey: [LEADS_QUERY_KEY, filters],
    queryFn: () => getLeadsApi(filters),
    staleTime: 30_000,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LeadFormData) => createLeadApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY] });
      toast.success('Lead created successfully');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to create lead');
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<LeadFormData> }) =>
      updateLeadApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY] });
      toast.success('Lead updated successfully');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update lead');
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLeadApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY] });
      toast.success('Lead deleted');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to delete lead');
    },
  });
}
