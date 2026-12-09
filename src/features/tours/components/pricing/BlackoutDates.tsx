/**
 * Blackout Dates Component
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BlackoutPeriod } from '../../types/pricing.types';
import { Plus, Edit2, Trash2, Calendar, AlertCircle, X, Check } from 'lucide-react';
import { useAuth } from '../../../../../context/AuthContext';

interface BlackoutDatesProps {
  periods: BlackoutPeriod[];
  onUpdate: (periods: BlackoutPeriod[]) => void;
}

export const BlackoutDates: React.FC<BlackoutDatesProps> = ({ periods, onUpdate }) => {
  const { t } = useTranslation('admin');
  const { isSuperAdmin } = useAuth();
  const [isEditingId, setIsEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<BlackoutPeriod | null>(null);

  const handleAdd = () => {
    setIsAdding(true);
    setEditingPeriod({
      id: `bp_${Date.now()}`,
      name: '',
      startDate: '',
      endDate: '',
      blocksAllTours: false,
      tourIds: [],
      allowManualOverride: true,
    });
  };

  const handleSave = () => {
    if (!editingPeriod || !editingPeriod.name) return;

    if (isAdding) {
      onUpdate([...periods, editingPeriod]);
      setIsAdding(false);
    } else if (isEditingId) {
      onUpdate(periods.map(p => (p.id === isEditingId ? editingPeriod : p)));
      setIsEditingId(null);
    }

    setEditingPeriod(null);
  };

  const handleDelete = (id: string) => {
    onUpdate(periods.filter(p => p.id !== id));
  };

  const getDaysCount = (start: string, end: string): number => {
    if (!start || !end) return 0;
    const diff = new Date(end).getTime() - new Date(start).getTime();
    return Math.ceil(diff / (1000 * 3600 * 24)) + 1;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{t('toursDetail.pricing.blackout.title')}</h3>
        <button
          onClick={handleAdd}
          className="inline-flex items-center px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('toursDetail.pricing.blackout.addBlackout')}
        </button>
      </div>

      {/* Add/Edit Form */}
      {(isAdding || isEditingId) && editingPeriod && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 space-y-3">
          <input
            type="text"
            placeholder={t('toursDetail.pricing.blackout.periodNamePlaceholder')}
            value={editingPeriod.name}
            onChange={(e) => setEditingPeriod({ ...editingPeriod, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">{t('toursDetail.pricing.startDate')}</label>
              <input
                type="date"
                value={editingPeriod.startDate}
                onChange={(e) => setEditingPeriod({ ...editingPeriod, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">{t('toursDetail.pricing.endDate')}</label>
              <input
                type="date"
                value={editingPeriod.endDate}
                onChange={(e) => setEditingPeriod({ ...editingPeriod, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <textarea
            placeholder={t('toursDetail.pricing.blackout.reasonPlaceholder')}
            value={editingPeriod.reason || ''}
            onChange={(e) => setEditingPeriod({ ...editingPeriod, reason: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 text-sm"
            rows={2}
          />

          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={editingPeriod.blocksAllTours}
                onChange={(e) =>
                  setEditingPeriod({ ...editingPeriod, blocksAllTours: e.target.checked })
                }
                className="w-4 h-4 rounded border-gray-300"
              />
              <span className="text-sm font-medium text-gray-700">{t('toursDetail.pricing.blackout.blocksAll')}</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={editingPeriod.allowManualOverride}
                onChange={(e) =>
                  setEditingPeriod({ ...editingPeriod, allowManualOverride: e.target.checked })
                }
                className="w-4 h-4 rounded border-gray-300"
              />
              <span className="text-sm font-medium text-gray-700">{t('toursDetail.pricing.blackout.allowOverride')}</span>
            </label>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Check className="h-4 w-4 mr-2" />
              {t('save')}
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                setIsEditingId(null);
                setEditingPeriod(null);
              }}
              className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              <X className="h-4 w-4 mr-2" />
              {t('cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Blackout Periods List */}
      {periods.length > 0 ? (
        <div className="space-y-2">
          {periods.map((period) => (
            <div
              key={period.id}
              className="bg-white border border-gray-200 rounded-lg p-4 flex items-start justify-between hover:shadow-sm transition-shadow"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900">{period.name}</h4>
                  {period.blocksAllTours && (
                    <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                      {t('allTours')}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm text-gray-600 ml-11">
                  <div>
                    <span className="text-xs text-gray-500">{t('toursDetail.pricing.from')}</span>
                    <p className="font-medium text-gray-900">{period.startDate}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">{t('toursDetail.pricing.to')}</span>
                    <p className="font-medium text-gray-900">{period.endDate}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">{t('toursDetail.pricing.duration')}</span>
                    <p className="font-medium text-gray-900">
                      {t('toursDetail.pricing.daysCount', { count: getDaysCount(period.startDate, period.endDate) })}
                    </p>
                  </div>
                  {period.reason && (
                    <div>
                      <span className="text-xs text-gray-500">{t('toursDetail.pricing.blackout.reason')}</span>
                      <p className="font-medium text-gray-900 truncate">{period.reason}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => {
                    setIsEditingId(period.id);
                    setEditingPeriod(period);
                  }}
                  className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  title={t('edit')}
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(period.id)}
                  disabled={!isSuperAdmin}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                  title={isSuperAdmin ? t('delete') : t('onlySuperAdminCanDelete')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-8 text-center">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">{t('toursDetail.pricing.blackout.empty')}</p>
          <p className="text-sm text-gray-500">{t('toursDetail.pricing.blackout.emptyHint')}</p>
        </div>
      )}
    </div>
  );
};
