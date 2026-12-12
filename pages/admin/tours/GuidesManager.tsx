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
import { Guide } from '../../../src/features/people/types/people.types';
import { GuideService } from '../../../src/features/people/services/guide.service';
import { Button, Input, Select, Modal, Badge } from '../../../src/shared/components/ui';
import { useAuth } from '../../../context/AuthContext';
import { useTranslation } from 'react-i18next';

const EMPTY_GUIDE: Omit<Guide, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  title: '',
  category: '',
  bio: '',
  photoUrl: '',
  email: '',
  phone: '',
  languages: [],
  status: 'active',
};

export const GuidesManager: React.FC = () => {
  const { t } = useTranslation('admin');
  const { isSuperAdmin } = useAuth();
  const [guides, setGuides] = useState<Guide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuide, setEditingGuide] = useState<Guide | null>(null);
  const [formData, setFormData] = useState<Omit<Guide, 'id' | 'createdAt' | 'updatedAt'>>(EMPTY_GUIDE);
  const [languagesText, setLanguagesText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    loadGuides();
  }, []);

  const loadGuides = async () => {
    setIsLoading(true);
    try {
      const data = await GuideService.getAll();
      setGuides(data);
    } catch (error) {
      showNotification('error', t('guidesPage.loadFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenModal = (guide?: Guide) => {
    if (guide) {
      setEditingGuide(guide);
      setFormData(guide);
      setLanguagesText((guide.languages || []).join(', '));
    } else {
      setEditingGuide(null);
      setFormData(EMPTY_GUIDE);
      setLanguagesText('');
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingGuide(null);
    setFormData(EMPTY_GUIDE);
    setLanguagesText('');
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showNotification('error', t('guidesPage.nameRequired'));
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        languages: languagesText.split(',').map(l => l.trim()).filter(Boolean),
      };
      if (editingGuide) {
        await GuideService.update(editingGuide.id, payload);
        showNotification('success', t('guidesPage.updated'));
      } else {
        await GuideService.create(payload);
        showNotification('success', t('guidesPage.created'));
      }
      handleCloseModal();
      await loadGuides();
    } catch (error) {
      showNotification('error', editingGuide ? t('guidesPage.updateFailed') : t('guidesPage.createFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (guide: Guide) => {
    if (!window.confirm(t('guidesPage.confirmDelete', { name: guide.name }))) {
      return;
    }
    try {
      await GuideService.remove(guide.id);
      showNotification('success', t('guidesPage.deleted'));
      await loadGuides();
    } catch (error) {
      showNotification('error', t('guidesPage.deleteFailed'));
    }
  };

  const filteredGuides = guides.filter(g =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (g.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (g.category || '').toLowerCase().includes(searchQuery.toLowerCase())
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
          <h1 className="text-2xl font-bold text-gray-900">{t('guides')}</h1>
          <p className="text-gray-500">{t('guidesPage.subtitle')}</p>
        </div>
        <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => handleOpenModal()}>
          {t('guidesPage.addGuide')}
        </Button>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={t('guidesPage.searchPlaceholder')}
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('guidesPage.headerGuide')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('category')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('languages')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('contactTableHeader')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('status')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">{t('guidesPage.loading')}</td>
                </tr>
              ) : filteredGuides.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    {searchQuery ? t('guidesPage.noMatch') : t('guidesPage.empty')}
                  </td>
                </tr>
              ) : (
                filteredGuides.map((guide) => (
                  <tr key={guide.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {guide.photoUrl ? (
                          <img src={guide.photoUrl} alt={guide.name} className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-500/15 flex items-center justify-center">
                            <UserRound className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">{guide.name}</div>
                          {guide.title && <div className="text-xs text-gray-500">{guide.title}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{guide.category || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {guide.languages.length > 0 ? guide.languages.join(', ') : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div>{guide.email || '—'}</div>
                      {guide.phone && <div className="text-xs text-gray-500">{guide.phone}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={guide.status === 'active' ? 'success' : 'default'} size="sm" className="uppercase">
                        {guide.status === 'active' ? t('active') : t('inactive')}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenModal(guide)}
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
                          title={t('edit')}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(guide)}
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
        title={editingGuide ? t('guidesPage.editGuide') : t('guidesPage.addGuide')}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t('guidesPage.nameLabel')}
              required
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={t('guidesPage.namePlaceholder')}
            />
            <Input
              label={t('guidesPage.titleLabel')}
              fullWidth
              value={formData.title || ''}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={t('guidesPage.titlePlaceholder')}
            />
            <Input
              label={t('category')}
              fullWidth
              value={formData.category || ''}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder={t('guidesPage.categoryPlaceholder')}
            />
            <Input
              label={t('guidesPage.languagesLabel')}
              fullWidth
              value={languagesText}
              onChange={(e) => setLanguagesText(e.target.value)}
              placeholder={t('guidesPage.languagesPlaceholder')}
            />
            <Input
              label={t('guidesPage.emailLabel')}
              type="email"
              fullWidth
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder={t('guidesPage.emailPlaceholder')}
            />
            <Input
              label={t('guidesPage.phoneLabel')}
              fullWidth
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder={t('guidesPage.phonePlaceholder')}
            />
          </div>

          <Input
            label={t('guidesPage.photoUrlLabel')}
            fullWidth
            value={formData.photoUrl || ''}
            onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
            placeholder={t('guidesPage.photoUrlPlaceholder')}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('guidesPage.bioLabel')}</label>
            <textarea
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:border-blue-500 focus:ring-blue-500"
              rows={3}
              value={formData.bio || ''}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder={t('guidesPage.bioPlaceholder')}
            />
          </div>

          <Select
            label={t('status')}
            fullWidth
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as Guide['status'] })}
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
              {isSaving ? t('guidesPage.saving') : editingGuide ? t('saveChanges') : t('guidesPage.createGuide')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
