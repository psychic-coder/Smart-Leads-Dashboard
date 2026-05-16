import mongoose, { FilterQuery } from 'mongoose';
import { Lead, ILeadDocument } from '../models/Lead';
import { ApiError } from '../utils/ApiError';
import {
  ILead,
  LeadFilters,
  LeadStatus,
  LeadSource,
  PaginatedLeadsResponse,
  UserRole,
} from '../types/shared';

function toILead(doc: ILeadDocument): ILead {
  return {
    _id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    status: doc.status,
    source: doc.source,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
    createdBy: doc.createdBy.toString(),
  };
}

function buildFilter(
  userId: string,
  userRole: UserRole,
  filters: LeadFilters
): FilterQuery<ILeadDocument> {
  const filter: FilterQuery<ILeadDocument> = {};

  // Sales users see only their own leads
  if (userRole !== 'admin') {
    filter.createdBy = new mongoose.Types.ObjectId(userId);
  }

  if (filters.status) filter.status = filters.status;
  if (filters.source) filter.source = filters.source;

  if (filters.search) {
    filter.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { email: { $regex: filters.search, $options: 'i' } },
    ];
  }

  return filter;
}

export async function getLeads(
  userId: string,
  userRole: UserRole,
  filters: LeadFilters
): Promise<PaginatedLeadsResponse> {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;
  const skip = (page - 1) * limit;

  const sortOrder: Record<string, 1 | -1> =
    filters.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  const filter = buildFilter(userId, userRole, filters);

  const [leads, totalCount] = await Promise.all([
    Lead.find(filter).sort(sortOrder).skip(skip).limit(limit).lean(),
    Lead.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalCount / limit);

  return {
    leads: (leads as unknown as ILeadDocument[]).map(toILead),
    pagination: {
      currentPage: page,
      totalPages,
      totalCount,
      limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

export async function getLeadById(
  id: string,
  userId: string,
  userRole: UserRole
): Promise<ILead> {
  const lead = await Lead.findById(id);
  if (!lead) throw new ApiError(404, 'Lead not found');

  if (userRole !== 'admin' && lead.createdBy.toString() !== userId) {
    throw new ApiError(403, 'You do not have permission to view this lead');
  }

  return toILead(lead);
}

export async function createLead(
  data: { name: string; email: string; status?: LeadStatus; source: LeadSource },
  userId: string
): Promise<ILead> {
  const lead = await Lead.create({ ...data, createdBy: new mongoose.Types.ObjectId(userId) });
  return toILead(lead);
}

export async function updateLead(
  id: string,
  data: Partial<{ name: string; email: string; status: LeadStatus; source: LeadSource }>,
  userId: string,
  userRole: UserRole
): Promise<ILead> {
  const lead = await Lead.findById(id);
  if (!lead) throw new ApiError(404, 'Lead not found');

  if (userRole !== 'admin' && lead.createdBy.toString() !== userId) {
    throw new ApiError(403, 'You can only edit your own leads');
  }

  const updated = await Lead.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Lead not found after update');

  return toILead(updated);
}

export async function deleteLead(id: string): Promise<void> {
  const lead = await Lead.findByIdAndDelete(id);
  if (!lead) throw new ApiError(404, 'Lead not found');
}

export async function exportLeads(
  userId: string,
  userRole: UserRole,
  filters: Omit<LeadFilters, 'page' | 'limit'>
): Promise<ILead[]> {
  const sortOrder: Record<string, 1 | -1> =
    filters.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  const filter = buildFilter(userId, userRole, filters);

  const leads = await Lead.find(filter).sort(sortOrder).lean();
  return (leads as unknown as ILeadDocument[]).map(toILead);
}
