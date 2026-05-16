import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useLeads, useCreateLead, useUpdateLead, useDeleteLead } from '../hooks/useLeads';
import { useExportCSV } from '../hooks/useExportCSV';
import { PageWrapper } from '../components/layout/PageWrapper';
import { LeadTable, LeadTableSkeleton } from '../components/leads/LeadTable';
import { LeadCard } from '../components/leads/LeadCard';
import { LeadFilters } from '../components/leads/LeadFilters';
import { LeadForm } from '../components/leads/LeadForm';
import { LeadDetailModal } from '../components/leads/LeadDetailModal';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Pagination } from '../components/ui/Pagination';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { ILead, LeadFormData } from '../types';

export function LeadsPage(): React.JSX.Element {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [searchParams, setSearchParams] = useSearchParams();

  const { data, isLoading, isError, refetch, isFetching } = useLeads();
  const createMutation = useCreateLead();
  const updateMutation = useUpdateLead();
  const deleteMutation = useDeleteLead();
  const { exportCSV, isExporting } = useExportCSV();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editLead, setEditLead] = useState<ILead | null>(null);
  const [deleteLead, setDeleteLead] = useState<ILead | null>(null);
  const [detailLead, setDetailLead] = useState<ILead | null>(null);

  const hasFilters =
    searchParams.get('status') ||
    searchParams.get('source') ||
    searchParams.get('search');

  const handleCreate = async (formData: LeadFormData): Promise<void> => {
    await createMutation.mutateAsync(formData);
    setIsAddOpen(false);
  };

  const handleUpdate = async (formData: LeadFormData): Promise<void> => {
    if (!editLead) return;
    await updateMutation.mutateAsync({ id: editLead._id, data: formData });
    setEditLead(null);
  };

  const handleDelete = async (): Promise<void> => {
    if (!deleteLead) return;
    await deleteMutation.mutateAsync(deleteLead._id);
    setDeleteLead(null);
  };

  const handlePageChange = (page: number): void => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', page.toString());
      return next;
    });
  };

  const leads = data?.leads ?? [];
  const pagination = data?.pagination;

  const pageActions = (
    <>
      {isAdmin && (
        <Button
          variant="secondary"
          size="sm"
          onClick={exportCSV}
          loading={isExporting}
          disabled={isExporting}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export CSV
        </Button>
      )}
      <Button variant="primary" size="sm" onClick={() => setIsAddOpen(true)}>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Lead
      </Button>
    </>
  );

  return (
    <PageWrapper title="Leads" actions={pageActions}>
      <div className="flex flex-col gap-4">
        <LeadFilters isFetching={isFetching && !isLoading} />

        {isError && (
          <ErrorMessage
            message="Failed to load leads. Please try again."
            onRetry={() => refetch()}
          />
        )}

        {isLoading && <LeadTableSkeleton />}

        {!isLoading && !isError && leads.length === 0 && (
          <EmptyState
            icon={
              <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
            title={hasFilters ? 'No results found' : isAdmin ? 'No leads in the system' : 'No leads yet'}
            description={
              hasFilters
                ? 'Try adjusting or clearing your filters.'
                : isAdmin
                ? 'Once leads are added, they will appear here.'
                : 'Create your first lead to get started.'
            }
            action={
              hasFilters
                ? { label: 'Clear filters', onClick: () => setSearchParams({}) }
                : { label: 'Add lead', onClick: () => setIsAddOpen(true) }
            }
          />
        )}

        {!isLoading && !isError && leads.length > 0 && (
          <>
            {/* Desktop table */}
            <div className="hidden md:block">
              <LeadTable
                leads={leads}
                isAdmin={isAdmin}
                onEdit={setEditLead}
                onDelete={setDeleteLead}
                onRowClick={setDetailLead}
              />
            </div>

            {/* Mobile card list */}
            <div className="flex flex-col gap-3 md:hidden">
              {leads.map((lead) => (
                <LeadCard
                  key={lead._id}
                  lead={lead}
                  isAdmin={isAdmin}
                  onEdit={setEditLead}
                  onDelete={setDeleteLead}
                  onClick={setDetailLead}
                />
              ))}
            </div>

            {pagination && (
              <Pagination pagination={pagination} onPageChange={handlePageChange} />
            )}
          </>
        )}
      </div>

      {/* Add Lead Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add New Lead">
        <LeadForm
          onSubmit={handleCreate}
          isLoading={createMutation.isPending}
          submitLabel="Create Lead"
        />
      </Modal>

      {/* Edit Lead Modal */}
      <Modal isOpen={!!editLead} onClose={() => setEditLead(null)} title="Edit Lead">
        {editLead && (
          <LeadForm
            defaultValues={editLead}
            onSubmit={handleUpdate}
            isLoading={updateMutation.isPending}
            submitLabel="Update Lead"
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteLead} onClose={() => setDeleteLead(null)} title="Delete Lead" maxWidth="sm">
        {deleteLead && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-gray-900 dark:text-gray-100">{deleteLead.name}</span>?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeleteLead(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                loading={deleteMutation.isPending}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Lead Detail Modal */}
      <LeadDetailModal lead={detailLead} onClose={() => setDetailLead(null)} />
    </PageWrapper>
  );
}
