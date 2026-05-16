import { Request, Response } from 'express';
import { z } from 'zod';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import * as leadsService from '../services/leadsService';
import { LeadFilters } from '../types/shared';

const createLeadSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  status: z.enum(['New', 'Contacted', 'Qualified', 'Lost']).optional(),
  source: z.enum(['Website', 'Instagram', 'Referral']),
});

const updateLeadSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  status: z.enum(['New', 'Contacted', 'Qualified', 'Lost']).optional(),
  source: z.enum(['Website', 'Instagram', 'Referral']).optional(),
});

export const getLeads = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const { status, source, search, sort, page, limit } = req.query as Record<string, string>;

  const filters: LeadFilters = {
    status: status as LeadFilters['status'],
    source: source as LeadFilters['source'],
    search: search || undefined,
    sort: (sort as LeadFilters['sort']) || 'latest',
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 10,
  };

  const result = await leadsService.getLeads(req.user!._id, req.user!.role, filters);
  sendSuccess(res, result);
});

export const getLeadById = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const lead = await leadsService.getLeadById(req.params['id']!, req.user!._id, req.user!.role);
  sendSuccess(res, lead);
});

export const createLead = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const parsed = createLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: 'Validation failed', details: parsed.error.issues });
    return;
  }

  const lead = await leadsService.createLead(parsed.data, req.user!._id);
  sendSuccess(res, lead, 'Lead created successfully', 201);
});

export const updateLead = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const parsed = updateLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: 'Validation failed', details: parsed.error.issues });
    return;
  }

  if (Object.keys(parsed.data).length === 0) {
    throw new ApiError(400, 'No fields provided for update');
  }

  const lead = await leadsService.updateLead(
    req.params['id']!,
    parsed.data,
    req.user!._id,
    req.user!.role
  );
  sendSuccess(res, lead, 'Lead updated successfully');
});

export const deleteLead = catchAsync(async (req: Request, res: Response): Promise<void> => {
  await leadsService.deleteLead(req.params['id']!);
  sendSuccess(res, null, 'Lead deleted successfully');
});

export const exportLeads = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const { status, source, search, sort } = req.query as Record<string, string>;

  const filters = {
    status: status as LeadFilters['status'],
    source: source as LeadFilters['source'],
    search: search || undefined,
    sort: (sort as LeadFilters['sort']) || 'latest',
  };

  const leads = await leadsService.exportLeads(req.user!._id, req.user!.role, filters);

  const header = 'Name,Email,Status,Source,Created At\n';
  const rows = leads
    .map((l) => `"${l.name}","${l.email}","${l.status}","${l.source}","${l.createdAt}"`)
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
  res.status(200).send(header + rows);
});
