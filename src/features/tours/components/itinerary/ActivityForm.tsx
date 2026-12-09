/**
 * Activity Form - Add/edit activities for itinerary days
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, ItineraryDayDetails } from '../../types/itinerary.types';
import { Button } from '../../../../shared/components/ui';
import { Save, X } from 'lucide-react';
import styles from './ActivityForm.module.css';

interface ActivityFormProps {
  day: ItineraryDayDetails;
  activity?: Activity;
  onSave: (activity: Activity) => void;
  onCancel: () => void;
}

export const ActivityForm: React.FC<ActivityFormProps> = ({
  day,
  activity,
  onSave,
  onCancel
}) => {
  const { t } = useTranslation('admin');
  const [formData, setFormData] = useState<Activity>(
    activity || {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      description: '',
      type: 'hiking',
      startTime: '09:00',
      endTime: '12:00',
      location: '',
      difficulty: 'moderate',
      physicalLevel: 'moderate',
      guide: '',
      groupSize: undefined,
      costPerPerson: undefined,
      included: true,
      equipment: [],
      notes: '',
      mandatory: false,
      order: 0
    }
  );

  const [equipmentInput, setEquipmentInput] = useState('');

  const handleSave = () => {
    if (!formData.name.trim() || !formData.startTime || !formData.endTime) {
      alert(t('toursDetail.itinerary.activityForm.fillRequired'));
      return;
    }

    const startTime = parseInt(formData.startTime.replace(':', ''));
    const endTime = parseInt(formData.endTime.replace(':', ''));
    if (startTime >= endTime) {
      alert(t('toursDetail.itinerary.activityForm.endAfterStart'));
      return;
    }

    onSave(formData);
  };

  const addEquipment = () => {
    if (equipmentInput.trim()) {
      setFormData(prev => ({
        ...prev,
        equipment: [...(prev.equipment || []), equipmentInput.trim()]
      }));
      setEquipmentInput('');
    }
  };

  const removeEquipment = (index: number) => {
    setFormData(prev => ({
      ...prev,
      equipment: (prev.equipment || []).filter((_, i) => i !== index)
    }));
  };

  return (
    <div className={styles.form}>
      <div className={styles.formHeader}>
        <h4>{activity ? t('toursDetail.itinerary.activityForm.edit') : t('toursDetail.itinerary.activityForm.add')}</h4>
      </div>

      <div className={styles.formContent}>
        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.activityForm.name')}</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className={styles.input}
            placeholder={t('toursDetail.itinerary.activityForm.namePlaceholder')}
          />
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.labels.description')}</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className={styles.textarea}
            rows={3}
            placeholder={t('toursDetail.itinerary.activityForm.descriptionPlaceholder')}
          />
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.labels.type')}</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className={styles.select}
            >
              <option value="hiking">{t('toursDetail.itinerary.activityTypes.hiking')}</option>
              <option value="sightseeing">{t('toursDetail.itinerary.activityTypes.sightseeing')}</option>
              <option value="cultural">{t('toursDetail.itinerary.activityTypes.cultural')}</option>
              <option value="adventure">{t('toursDetail.itinerary.activityTypes.adventure')}</option>
              <option value="relaxation">{t('toursDetail.itinerary.activityTypes.relaxation')}</option>
              <option value="wildlife">{t('toursDetail.itinerary.activityTypes.wildlife')}</option>
              <option value="water">{t('toursDetail.itinerary.activityTypes.water')}</option>
              <option value="food">{t('toursDetail.itinerary.activityTypes.food')}</option>
              <option value="other">{t('toursDetail.itinerary.activityTypes.other')}</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.activityForm.difficulty')}</label>
            <select
              value={formData.difficulty}
              onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value as any }))}
              className={styles.select}
            >
              <option value="easy">{t('toursDetail.itinerary.difficulties.easy')}</option>
              <option value="moderate">{t('toursDetail.itinerary.difficulties.moderate')}</option>
              <option value="difficult">{t('toursDetail.itinerary.difficulties.difficult')}</option>
              <option value="extreme">{t('toursDetail.itinerary.difficulties.extreme')}</option>
            </select>
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.activityForm.startTime')}</label>
            <input
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.activityForm.endTime')}</label>
            <input
              type="time"
              value={formData.endTime}
              onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
              className={styles.input}
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.labels.location')}</label>
          <input
            type="text"
            value={formData.location || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
            className={styles.input}
            placeholder={t('toursDetail.itinerary.activityForm.locationPlaceholder')}
          />
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.activityForm.guideName')}</label>
            <input
              type="text"
              value={formData.guide || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, guide: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.activityForm.guidePlaceholder')}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.activityForm.groupSize')}</label>
            <input
              type="number"
              value={formData.groupSize || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, groupSize: e.target.value ? parseInt(e.target.value) : undefined }))}
              className={styles.input}
              placeholder={t('maxParticipants')}
            />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.activityForm.costPerPerson')}</label>
            <input
              type="number"
              step="0.01"
              value={formData.costPerPerson || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, costPerPerson: e.target.value ? parseFloat(e.target.value) : undefined }))}
              className={styles.input}
              placeholder="0.00"
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.activityForm.physicalLevel')}</label>
            <select
              value={formData.physicalLevel || 'moderate'}
              onChange={(e) => setFormData(prev => ({ ...prev, physicalLevel: e.target.value as any }))}
              className={styles.select}
            >
              <option value="low">{t('toursDetail.itinerary.physicalLevels.low')}</option>
              <option value="moderate">{t('toursDetail.itinerary.physicalLevels.moderate')}</option>
              <option value="high">{t('toursDetail.itinerary.physicalLevels.high')}</option>
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.activityForm.equipment')}</label>
          <div className={styles.equipmentInput}>
            <input
              type="text"
              value={equipmentInput}
              onChange={(e) => setEquipmentInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addEquipment()}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.activityForm.equipmentPlaceholder')}
            />
            <button onClick={addEquipment} className={styles.addBtn}>+</button>
          </div>
          {formData.equipment && formData.equipment.length > 0 && (
            <div className={styles.equipmentList}>
              {formData.equipment.map((item, index) => (
                <span key={index} className={styles.equipmentTag}>
                  {item}
                  <button onClick={() => removeEquipment(index)}>×</button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.labels.notes')}</label>
          <textarea
            value={formData.notes || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            className={styles.textarea}
            rows={2}
            placeholder={t('toursDetail.itinerary.activityForm.notesPlaceholder')}
          />
        </div>

        <div className={styles.checkboxes}>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={formData.included}
              onChange={(e) => setFormData(prev => ({ ...prev, included: e.target.checked }))}
            />
            <span>{t('toursDetail.itinerary.labels.includedInPrice')}</span>
          </label>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={formData.mandatory}
              onChange={(e) => setFormData(prev => ({ ...prev, mandatory: e.target.checked }))}
            />
            <span>{t('toursDetail.itinerary.activityForm.mandatory')}</span>
          </label>
        </div>
      </div>

      <div className={styles.formActions}>
        <Button onClick={onCancel} variant="secondary-dark" icon={<X className="h-4 w-4" />}>
          {t('cancel')}
        </Button>
        <Button onClick={handleSave} variant="primary" icon={<Save className="h-4 w-4" />}>
          {t('toursDetail.itinerary.activityForm.save')}
        </Button>
      </div>
    </div>
  );
};
