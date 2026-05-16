import React from 'react';
import { ILead } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatDate } from '../../utils';

interface LeadCardProps {
  lead: ILead;
  isAdmin: boolean;
  onEdit: (lead: ILead) => void;
  onDelete: (lead: ILead) => void;
  onClick: (lead: ILead) => void;
}

export function LeadCard({
  lead,
  isAdmin,
  onEdit,
  onDelete,
  onClick,
}: LeadCardProps): React.JSX.Element {
  return (
    <div
      className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900
        p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => onClick(lead)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(lead)}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="font-semibold text-gray-900 dark:text-gray-100">{lead.name}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{lead.email}</p>
        </div>
        <Badge variant={lead.status}>{lead.status}</Badge>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant={lead.source}>{lead.source}</Badge>
          <span className="text-xs text-gray-400">{formatDate(lead.createdAt)}</span>
        </div>
        <div
          className="flex gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button variant="ghost" size="sm" onClick={() => onEdit(lead)} aria-label="Edit lead">
            ✏️
          </Button>
          {isAdmin && (
            <Button variant="ghost" size="sm" onClick={() => onDelete(lead)} aria-label="Delete lead">
              🗑️
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
