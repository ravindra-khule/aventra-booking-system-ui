/**
 * Transportation Form - Add/edit transportation segments
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Transportation } from '../../types/itinerary.types';
import { Button } from '../../../../shared/components/ui';
import { Save, X } from 'lucide-react';
import styles from './TransportationForm.module.css';

interface TransportationFormProps {
  transport?: Transportation;
  onSave: (transport: Transportation) => void;
  onCancel: () => void;
}

export const TransportationForm: React.FC<TransportationFormProps> = ({
  transport,
  onSave,
  onCancel
}) => {
  const { t } = useTranslation('admin');
  const [formData, setFormData] = useState<Transportation>(
    transport || {
      id: Math.random().toString(36).substr(2, 9),
      type: 'bus',
      description: '',
      departureLocation: '',
      arrivalLocation: '',
      departureTime: '',
      arrivalTime: '',
      duration: '',
      distance: '',
      provider: '',
      bookingReference: '',
      notes: '',
      includedInPrice: true
    }
  );

  const handleSave = () => {
    if (!formData.description.trim() || !formData.departureLocation.trim() || !formData.arrivalLocation.trim()) {
      alert(t('toursDetail.itinerary.transportForm.fillRequired'));
      return;
    }
    onSave(formData);
  };

  return (
    <div className={styles.form}>
      <div className={styles.formHeader}>
        <h4>{transport ? t('toursDetail.itinerary.transportForm.edit') : t('toursDetail.itinerary.transportForm.add')}</h4>
      </div>

      <div className={styles.formContent}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.labels.type')}</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className={styles.select}
            >
              <option value="flight">{t('toursDetail.itinerary.transportTypes.flight')}</option>
              <option value="bus">{t('toursDetail.itinerary.transportTypes.bus')}</option>
              <option value="train">{t('toursDetail.itinerary.transportTypes.train')}</option>
              <option value="car">{t('toursDetail.itinerary.transportTypes.car')}</option>
              <option value="boat">{t('toursDetail.itinerary.transportTypes.boat')}</option>
              <option value="cable_car">{t('toursDetail.itinerary.transportTypes.cable_car')}</option>
              <option value="hiking">{t('toursDetail.itinerary.transportTypes.hiking')}</option>
              <option value="other">{t('toursDetail.itinerary.transportTypes.other')}</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.transportForm.provider')}</label>
            <input
              type="text"
              value={formData.provider || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, provider: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.transportForm.providerPlaceholder')}
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.transportForm.description')}</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className={styles.input}
            placeholder={t('toursDetail.itinerary.transportForm.descriptionPlaceholder')}
          />
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.transportForm.departureLocation')}</label>
            <input
              type="text"
              value={formData.departureLocation}
              onChange={(e) => setFormData(prev => ({ ...prev, departureLocation: e.target.value }))}
              className={styles.input}
              placeholder={t('startingPoint')}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.transportForm.arrivalLocation')}</label>
            <input
              type="text"
              value={formData.arrivalLocation}
              onChange={(e) => setFormData(prev => ({ ...prev, arrivalLocation: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.transportForm.arrivalPlaceholder')}
            />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.transportForm.departureTime')}</label>
            <input
              type="time"
              value={formData.departureTime || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, departureTime: e.target.value }))}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.transportForm.arrivalTime')}</label>
            <input
              type="time"
              value={formData.arrivalTime || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, arrivalTime: e.target.value }))}
              className={styles.input}
            />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.transportForm.duration')}</label>
            <input
              type="text"
              value={formData.duration || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.transportForm.durationPlaceholder')}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.transportForm.distance')}</label>
            <input
              type="text"
              value={formData.distance || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, distance: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.transportForm.distancePlaceholder')}
            />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.transportForm.bookingRef')}</label>
            <input
              type="text"
              value={formData.bookingReference || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, bookingReference: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.transportForm.bookingRefPlaceholder')}
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.transportForm.notes')}</label>
          <textarea
            value={formData.notes || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            className={styles.textarea}
            rows={2}
            placeholder={t('toursDetail.itinerary.transportForm.notesPlaceholder')}
          />
        </div>

        <div className={styles.checkbox}>
          <label>
            <input
              type="checkbox"
              checked={formData.includedInPrice}
              onChange={(e) => setFormData(prev => ({ ...prev, includedInPrice: e.target.checked }))}
            />
            <span>{t('toursDetail.itinerary.labels.includedInPrice')}</span>
          </label>
        </div>
      </div>

      <div className={styles.formActions}>
        <Button onClick={onCancel} variant="secondary-dark" icon={<X className="h-4 w-4" />}>
          {t('cancel')}
        </Button>
        <Button onClick={handleSave} variant="primary" icon={<Save className="h-4 w-4" />}>
          {t('toursDetail.itinerary.transportForm.save')}
        </Button>
      </div>
    </div>
  );
};
