import { axiosInstance } from './axiosInstance';
import {
  ApiResponse,
  ILead,
  LeadFilters,
  LeadFormData,
  PaginatedLeadsResponse,
} from '../types';

export async function getLeadsApi(filters: LeadFilters): Promise<PaginatedLeadsResponse> {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.source) params.set('source', filters.source);
  if (filters.search) params.set('search', filters.search);
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.page) params.set('page', filters.page.toString());
  if (filters.limit) params.set('limit', filters.limit.toString());

  const res = await axiosInstance.get<ApiResponse<PaginatedLeadsResponse>>(
    `/leads?${params.toString()}`
  );
  if (!res.data.data) throw new Error('No data returned');
  return res.data.data;
}

export async function getLeadByIdApi(id: string): Promise<ILead> {
  const res = await axiosInstance.get<ApiResponse<ILead>>(`/leads/${id}`);
  if (!res.data.data) throw new Error('No data returned');
  return res.data.data;
}

export async function createLeadApi(data: LeadFormData): Promise<ILead> {
  const res = await axiosInstance.post<ApiResponse<ILead>>('/leads', data);
  if (!res.data.data) throw new Error('No data returned');
  return res.data.data;
}

export async function updateLeadApi(id: string, data: Partial<LeadFormData>): Promise<ILead> {
  const res = await axiosInstance.put<ApiResponse<ILead>>(`/leads/${id}`, data);
  if (!res.data.data) throw new Error('No data returned');
  return res.data.data;
}

export async function deleteLeadApi(id: string): Promise<void> {
  await axiosInstance.delete(`/leads/${id}`);
}

export async function exportLeadsApi(filters: Omit<LeadFilters, 'page' | 'limit'>): Promise<Blob> {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.source) params.set('source', filters.source);
  if (filters.search) params.set('search', filters.search);
  if (filters.sort) params.set('sort', filters.sort);

  const res = await axiosInstance.get(`/leads/export?${params.toString()}`, {
    responseType: 'blob',
  });
  return res.data as Blob;
}
