import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle,
  AlertCircle,
  UserRound,
} from 'lucide-react';
import { TeamMember } from '../../../src/features/people/types/people.types';
import { TeamService } from '../../../src/features/people/services/team.service';
import { Button, Input, Select, Modal, Badge } from '../../../src/shared/components/ui';
import { useAuth } from '../../../context/AuthContext';
import { useTranslation } from 'react-i18next';

const EMPTY_MEMBER: Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  role: '',
  category: '',
  bio: '',
  photoUrl: '',
  email: '',
  displayOrder: 0,
  status: 'active',
};

export const TeamMembersManager: React.FC = () => {
  const { t } = useTranslation('admin');
  const { isSuperAdmin } = useAuth();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [formData, setFormData] = useState<Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'>>(EMPTY_MEMBER);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    setIsLoading(true);
    try {
      const data = await TeamService.getAll();
      setMembers(data);
    } catch (error) {
      showNotification('error', t('teamPage.loadFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenModal = (member?: TeamMember) => {
    if (member) {
      setEditingMember(member);
      setFormData(member);
    } else {
      setEditingMember(null);
      setFormData(EMPTY_MEMBER);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingMember(null);
    setFormData(EMPTY_MEMBER);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showNotification('error', t('teamPage.nameRequired'));
      return;
    }

    setIsSaving(true);
    try {
      if (editingMember) {
        await TeamService.update(editingMember.id, formData);
        showNotification('success', t('teamPage.updated'));
      } else {
        await TeamService.create(formData);
        showNotification('success', t('teamPage.created'));
      }
      handleCloseModal();
      await loadMembers();
    } catch (error) {
      showNotification('error', editingMember ? t('teamPage.updateFailed') : t('teamPage.createFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (member: TeamMember) => {
    if (!window.confirm(t('teamPage.confirmDelete', { name: member.name }))) {
      return;
    }
    try {
      await TeamService.remove(member.id);
      showNotification('success', t('teamPage.deleted'));
      await loadMembers();
    } catch (error) {
      showNotification('error', t('teamPage.deleteFailed'));
    }
  };

  const filteredMembers = members.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (m.role || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (m.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white`}>
          {notification.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap gap-3 justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('teamMembers')}</h1>
          <p className="text-gray-500">{t('teamPage.subtitle')}</p>
        </div>
        <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => handleOpenModal()}>
          {t('teamPage.addMember')}
        </Button>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={t('teamPage.searchPlaceholder')}
              className="pl-10 pr-3 py-2 w-full border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('teamPage.headerMember')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('category')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('teamPage.emailLabel')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('teamPage.headerOrder')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('status')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">{t('teamPage.loading')}</td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    {searchQuery ? t('teamPage.noMatch') : t('teamPage.empty')}
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {member.photoUrl ? (
                          <img src={member.photoUrl} alt={member.name} className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-500/15 flex items-center justify-center">
                            <UserRound className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">{member.name}</div>
                          {member.role && <div className="text-xs text-gray-500">{member.role}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{member.category || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{member.email || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{member.displayOrder}</td>
                    <td className="px-6 py-4">
                      <Badge variant={member.status === 'active' ? 'success' : 'default'} size="sm" className="uppercase">
                        {member.status === 'active' ? t('active') : t('inactive')}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenModal(member)}
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
                          title={t('edit')}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(member)}
                          className="p-2 rounded-lg hover:bg-gray-100 text-red-500"
                          title={t('delete')}
                          disabled={!isSuperAdmin}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingMember ? t('teamPage.editMember') : t('teamPage.addMember')}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t('teamPage.nameLabel')}
              required
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={t('teamPage.namePlaceholder')}
            />
            <Input
              label={t('teamPage.roleLabel')}
              fullWidth
              value={formData.role || ''}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              placeholder={t('teamPage.rolePlaceholder')}
            />
            <Input
              label={t('category')}
              fullWidth
              value={formData.category || ''}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder={t('teamPage.categoryPlaceholder')}
            />
            <Input
              label={t('teamPage.emailLabel')}
              type="email"
              fullWidth
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder={t('teamPage.emailPlaceholder')}
            />
            <Input
              label={t('teamPage.displayOrderLabel')}
              type="number"
              fullWidth
              value={formData.displayOrder}
              onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
              min={0}
            />
          </div>

          <Input
            label={t('teamPage.photoUrlLabel')}
            fullWidth
            value={formData.photoUrl || ''}
            onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
            placeholder={t('teamPage.photoUrlPlaceholder')}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('teamPage.bioLabel')}</label>
            <textarea
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:border-blue-500 focus:ring-blue-500"
              rows={3}
              value={formData.bio || ''}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder={t('teamPage.bioPlaceholder')}
            />
          </div>

          <Select
            label={t('status')}
            fullWidth
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as TeamMember['status'] })}
            options={[
              { value: 'active', label: t('active') },
              { value: 'inactive', label: t('inactive') },
            ]}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary-dark" onClick={handleCloseModal} disabled={isSaving}>
              {t('cancel')}
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={isSaving}>
              {isSaving ? t('teamPage.saving') : editingMember ? t('saveChanges') : t('teamPage.createMember')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
