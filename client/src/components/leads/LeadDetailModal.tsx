import React from 'react';
import { ILead } from '../../types';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { formatDate } from '../../utils';

interface LeadDetailModalProps {
  lead: ILead | null;
  onClose: () => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
        {label}
      </span>
      <div className="text-sm text-gray-900 dark:text-gray-100">{children}</div>
    </div>
  );
}

export function LeadDetailModal({ lead, onClose }: LeadDetailModalProps): React.JSX.Element | null {
  if (!lead) return null;

  return (
    <Modal isOpen={!!lead} onClose={onClose} title="Lead Details" maxWidth="md">
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 dark:bg-teal-900/40 text-lg font-bold text-teal-700 dark:text-teal-300">
            {lead.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-gray-100">{lead.name}</p>
            <p className="text-sm text-gray-500">{lead.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Status">
            <Badge variant={lead.status}>{lead.status}</Badge>
          </Field>
          <Field label="Source">
            <Badge variant={lead.source}>{lead.source}</Badge>
          </Field>
          <Field label="Created">
            <span>{formatDate(lead.createdAt)}</span>
          </Field>
          <Field label="Last Updated">
            <span>{formatDate(lead.updatedAt)}</span>
          </Field>
          <Field label="Lead ID">
            <span className="font-mono text-xs text-gray-400 dark:text-gray-500 break-all">
              {lead._id}
            </span>
          </Field>
        </div>
      </div>
    </Modal>
  );
}
