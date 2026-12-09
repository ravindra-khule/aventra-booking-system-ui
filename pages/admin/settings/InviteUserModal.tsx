import React, { useState } from 'react';
import { X, Mail, UserPlus, Send } from 'lucide-react';
import { UserRole } from '../../../src/shared/types/common.types';
import { useTranslation } from 'react-i18next';

// Map DB role codes to translation keys under users.roles.*
const ROLE_KEY: Record<string, string> = {
  SUPER_ADMIN: 'superAdmin',
  ADMIN: 'admin',
  MANAGER: 'manager',
  SUPPORT: 'support',
  ACCOUNTANT: 'accountant',
  DEVELOPER: 'developer',
  CUSTOMER: 'customer',
  GUEST: 'guest',
};

interface InviteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (email: string, role: UserRole) => Promise<void>;
}

export const InviteUserModal: React.FC<InviteUserModalProps> = ({ isOpen, onClose, onSend }) => {
  const { t } = useTranslation('settings');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.SUPPORT);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email.trim()) {
      setError(t('users.errors.emailRequired'));
      return;
    }
    
    if (!validateEmail(email)) {
      setError(t('users.errors.emailInvalid'));
      return;
    }
    
    setLoading(true);
    try {
      await onSend(email, role);
      // Reset form
      setEmail('');
      setRole(UserRole.SUPPORT);
      setMessage('');
      onClose();
    } catch (error) {
      console.error('Failed to send invitation:', error);
      setError(t('users.errors.sendInvitationRetry'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <UserPlus className="w-6 h-6" />
            {t('users.modal.inviteTitle')}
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
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>{t('users.modal.noteLabel')}</strong> {t('users.modal.inviteNote')}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('users.modal.emailAddress')} *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  error ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder={t('users.modal.emailExamplePlaceholder')}
              />
            </div>
            {error && (
              <p className="text-red-500 text-xs mt-1">{error}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('users.modal.role')} *
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value={UserRole.SUPER_ADMIN}>{t('users.roleOptions.superAdmin')}</option>
              <option value={UserRole.ADMIN}>{t('users.roleOptions.admin')}</option>
              <option value={UserRole.SUPPORT}>{t('users.roleOptions.support')}</option>
              <option value={UserRole.ACCOUNTANT}>{t('users.roleOptions.accountant')}</option>
              <option value={UserRole.DEVELOPER}>{t('users.roleOptions.developer')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('users.modal.personalMessage')}
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('users.modal.personalMessagePlaceholder')}
            />
          </div>

          {/* Preview */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">{t('users.modal.preview')}</h4>
            <div className="text-sm text-gray-600 space-y-2">
              <p><strong>{t('users.modal.to')}</strong> {email || t('users.modal.emailExamplePlaceholder')}</p>
              <p><strong>{t('users.modal.subject')}</strong> {t('users.modal.inviteSubject')}</p>
              <p><strong>{t('users.modal.roleLabel')}</strong> {t(`users.roles.${ROLE_KEY[role] || 'customer'}`)}</p>
              {message && (
                <div className="mt-3 pt-3 border-t border-gray-300">
                  <p className="text-xs text-gray-500 mb-1">{t('users.modal.personalMessageLabel')}</p>
                  <p className="italic">{message}</p>
                </div>
              )}
            </div>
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
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>{t('users.actions.sending')}</>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  {t('users.actions.sendInvitation')}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
