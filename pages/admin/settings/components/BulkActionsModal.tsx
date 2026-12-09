import React, { useState } from 'react';
import { X, AlertCircle, Shield } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { useTranslation } from 'react-i18next';

// Map UI role labels to translation keys under users.roles.*
const ROLE_LABEL_KEY: Record<string, string> = {
  'Super Admin': 'superAdmin',
  'Admin': 'admin',
  'Manager': 'manager',
  'Support': 'support',
  'Accountant': 'accountant',
  'Developer': 'developer',
  'Customer': 'customer',
};

interface BulkActionsModalProps {
  selectedCount: number;
  onAction: (action: {
    action: 'activate' | 'deactivate' | 'delete' | 'assignRole';
    roleToAssign?: string;
  }) => void;
  onClose: () => void;
}

export const BulkActionsModal: React.FC<BulkActionsModalProps> = ({
  selectedCount,
  onAction,
  onClose,
}) => {
  const { t } = useTranslation('settings');
  const { isSuperAdmin } = useAuth();
  const [selectedAction, setSelectedAction] = useState<
    'activate' | 'deactivate' | 'delete' | 'assignRole' | null
  >(null);
  const [selectedRole, setSelectedRole] = useState<string>('');

  const handleSubmit = () => {
    if (!selectedAction) {
      alert(t('users.errors.selectAction'));
      return;
    }

    if (selectedAction === 'assignRole' && !selectedRole) {
      alert(t('users.errors.selectRole'));
      return;
    }

    onAction({
      action: selectedAction,
      roleToAssign: selectedAction === 'assignRole' ? selectedRole : undefined,
    });
  };

  const getConfirmationMessage = () => {
    switch (selectedAction) {
      case 'activate':
        return t('users.bulk.confirmActivate', { count: selectedCount });
      case 'deactivate':
        return t('users.bulk.confirmDeactivate', { count: selectedCount });
      case 'delete':
        return t('users.bulk.confirmDelete', { count: selectedCount });
      case 'assignRole':
        return t('users.bulk.confirmAssignRole', {
          count: selectedCount,
          role: t(`users.roles.${ROLE_LABEL_KEY[selectedRole] || 'customer'}`),
        });
      default:
        return '';
    }
  };

  const getDangerText = () => {
    switch (selectedAction) {
      case 'delete':
        return t('users.bulk.dangerDelete');
      case 'deactivate':
        return t('users.bulk.dangerDeactivate');
      default:
        return '';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">{t('users.bulkActions')}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="h-6 w-6 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Selected Count */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-900">
              {t('users.selectedCount', { count: selectedCount })}
            </p>
          </div>

          {/* Action Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              {t('users.bulk.selectAction')}
            </label>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="action"
                  value="activate"
                  checked={selectedAction === 'activate'}
                  onChange={(e) => setSelectedAction(e.target.value as any)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm text-gray-700">{t('users.bulk.activate')}</span>
              </label>

              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="action"
                  value="deactivate"
                  checked={selectedAction === 'deactivate'}
                  onChange={(e) => setSelectedAction(e.target.value as any)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm text-gray-700">{t('users.bulk.deactivate')}</span>
              </label>

              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="action"
                  value="assignRole"
                  checked={selectedAction === 'assignRole'}
                  onChange={(e) => setSelectedAction(e.target.value as any)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm text-gray-700">{t('users.bulk.assignRole')}</span>
              </label>

              <label
                className={`flex items-center gap-3 p-3 border border-red-200 rounded-lg ${
                  isSuperAdmin
                    ? 'hover:bg-red-50 cursor-pointer'
                    : 'opacity-40 cursor-not-allowed'
                }`}
                title={isSuperAdmin ? undefined : t('users.onlySuperAdmin')}
              >
                <input
                  type="radio"
                  name="action"
                  value="delete"
                  checked={selectedAction === 'delete'}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setSelectedAction(e.target.value as any)}
                  className="w-4 h-4 text-red-600"
                />
                <span className="text-sm text-red-600 font-medium">{t('users.bulk.delete')}</span>
              </label>
            </div>
          </div>

          {/* Role Selection */}
          {selectedAction === 'assignRole' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {t('users.bulk.selectRole')}
              </label>
              <div className="relative">
                <Shield className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{t('users.bulk.selectRolePlaceholder')}</option>
                  <option value="Super Admin">{t('users.roles.superAdmin')}</option>
                  <option value="Admin">{t('users.roles.admin')}</option>
                  <option value="Manager">{t('users.roles.manager')}</option>
                  <option value="Support">{t('users.roles.support')}</option>
                </select>
              </div>
            </div>
          )}

          {/* Confirmation Message */}
          {selectedAction && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-900">
                {getConfirmationMessage()}
              </p>
            </div>
          )}

          {/* Danger Warning */}
          {getDangerText() && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{getDangerText()}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            {t('users.actions.cancel')}
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedAction}
            className={`px-6 py-2 rounded-lg transition font-medium text-white ${
              selectedAction === 'delete'
                ? 'bg-red-600 hover:bg-red-700 disabled:bg-red-400'
                : 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400'
            }`}
          >
            {t('users.actions.apply')}
          </button>
        </div>
      </div>
    </div>
  );
};
