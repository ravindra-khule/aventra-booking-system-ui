import React, { useState } from 'react';
import { Button } from './ui';
import { Mail, Download, Trash2, Eye, ChevronDown, X } from 'lucide-react';

export interface BulkAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  variant?: 'primary' | 'danger' | 'secondary' | 'secondary-dark' | 'tertiary' | 'success';
  onClick: () => void;
  confirm?: boolean;
  confirmMessage?: string;
  disabled?: boolean;
}

interface BulkActionsToolbarProps {
  selectedCount: number;
  actions: BulkAction[];
  onClearSelection: () => void;
}

/**
 * Reusable bulk actions toolbar component
 * Displays selected item count and an "Actions" dropdown menu
 */
export const BulkActionsToolbar: React.FC<BulkActionsToolbarProps> = ({
  selectedCount,
  actions,
  onClearSelection,
}) => {
  const [open, setOpen] = useState(false);

  if (selectedCount === 0) return null;

  const handleActionClick = (action: BulkAction) => {
    if (action.confirm && action.confirmMessage) {
      if (window.confirm(action.confirmMessage)) {
        action.onClick();
      }
    } else {
      action.onClick();
    }
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="text-sm text-blue-800 font-medium">
        {selectedCount} item(s) selected
      </div>
      <div className="relative inline-block text-left">
        <Button
          onClick={() => setOpen((prev) => !prev)}
          variant="primary"
          size="sm"
          className="gap-2"
        >
          Actions
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </Button>
        {open && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setOpen(false)}
            />
            <div className="absolute right-0 z-20 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
              {actions.map((action) => (
                <button
                  key={action.id}
                  disabled={action.disabled}
                  title={action.disabled ? 'Only Super Admin can delete records' : undefined}
                  className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent ${
                    action.variant === 'danger'
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  onClick={() => {
                    setOpen(false);
                    handleActionClick(action);
                  }}
                >
                  {action.icon}
                  {action.label}
                </button>
              ))}
              <div className="border-t border-gray-200" />
              <button
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setOpen(false);
                  onClearSelection();
                }}
              >
                <X className="h-4 w-4" />
                Clear Selection
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
