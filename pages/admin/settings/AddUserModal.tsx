import React, { useState } from 'react';
import { X, Mail, User as UserIcon, Phone, Shield, Lock } from 'lucide-react';
import { UserRole, UserStatus } from '../../../src/shared/types/common.types';
import { useTranslation } from 'react-i18next';

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (userData: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role: UserRole;
    status: UserStatus;
    twoFactorEnabled: boolean;
    notes?: string;
  }) => Promise<void>;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({ isOpen, onClose, onSave }) => {
  const { t } = useTranslation('settings');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: UserRole.SUPPORT,
    status: UserStatus.ACTIVE,
    twoFactorEnabled: false,
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = t('users.errors.nameRequired');
    }
    
    if (!formData.email.trim()) {
      newErrors.email = t('users.errors.emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t('users.errors.emailInvalid');
    }
    
    if (!formData.password.trim()) {
      newErrors.password = t('users.errors.passwordRequired');
    } else if (formData.password.length < 8) {
      newErrors.password = t('users.errors.passwordMin');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    try {
      console.log('Creating user with data:', { ...formData, password: '****' });
      await onSave({
        ...formData,
        phone: formData.phone || undefined,
        notes: formData.notes || undefined
      });
      // Reset form after successful creation
      setFormData({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: UserRole.SUPPORT,
        status: UserStatus.ACTIVE,
        twoFactorEnabled: false,
        notes: ''
      });
      onClose();
    } catch (error) {
      console.error('Failed to create user:', error);
      alert(t('users.errors.createRetry'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <UserIcon className="w-6 h-6" />
            {t('users.addNewUser')}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-4">{t('users.modal.basicInfo')}</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('users.modal.fullName')} *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('users.modal.fullNamePlaceholder')}
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('users.modal.emailAddress')} *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('users.modal.emailPlaceholder')}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('users.modal.password')} *
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                    errors.password ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('users.modal.passwordPlaceholder')}
                />
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">{t('users.modal.passwordMinHint')}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('users.modal.phoneNumber')}
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder={t('users.modal.phonePlaceholder')}
                />
              </div>
            </div>
          </div>

          {/* Role & Status */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-4">{t('users.modal.accessStatus')}</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('users.modal.role')} *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value={UserRole.SUPER_ADMIN}>{t('users.roles.superAdmin')}</option>
                  <option value={UserRole.ADMIN}>{t('users.roles.admin')}</option>
                  <option value={UserRole.SUPPORT}>{t('users.roles.support')}</option>
                  <option value={UserRole.ACCOUNTANT}>{t('users.roles.accountant')}</option>
                  <option value={UserRole.DEVELOPER}>{t('users.roles.developer')}</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {formData.role === UserRole.SUPER_ADMIN && t('users.roleHints.superAdmin')}
                  {formData.role === UserRole.ADMIN && t('users.roleHints.admin')}
                  {formData.role === UserRole.SUPPORT && t('users.roleHints.support')}
                  {formData.role === UserRole.ACCOUNTANT && t('users.roleHints.accountant')}
                  {formData.role === UserRole.DEVELOPER && t('users.roleHints.developer')}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('users.modal.status')} *
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as UserStatus })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value={UserStatus.ACTIVE}>{t('users.status.active')}</option>
                  <option value={UserStatus.INACTIVE}>{t('users.status.inactive')}</option>
                  <option value={UserStatus.PENDING}>{t('users.status.pending')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Security */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-4">{t('users.modal.securitySettings')}</h4>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="twoFactor"
                checked={formData.twoFactorEnabled}
                onChange={(e) => setFormData({ ...formData, twoFactorEnabled: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="twoFactor" className="ml-2 block text-sm text-gray-700">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  {t('users.modal.enable2fa')}
                </div>
              </label>
            </div>
            <p className="text-xs text-gray-500 mt-2 ml-6">
              {t('users.modal.twoFactorHint')}
            </p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('users.modal.notesOptional')}
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('users.modal.notesPlaceholder')}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              {t('users.actions.cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t('users.actions.creating') : t('users.actions.createUser')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
