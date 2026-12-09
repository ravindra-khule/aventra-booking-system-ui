/**
 * Accommodation Form - Add/edit accommodation for itinerary days
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Accommodation } from '../../types/itinerary.types';
import { Button } from '../../../../shared/components/ui';
import { Save, X } from 'lucide-react';
import styles from './AccommodationForm.module.css';

interface AccommodationFormProps {
  accommodation?: Accommodation;
  onSave: (accommodation: Accommodation) => void;
  onCancel: () => void;
}

export const AccommodationForm: React.FC<AccommodationFormProps> = ({
  accommodation,
  onSave,
  onCancel
}) => {
  const { t } = useTranslation('admin');
  const [formData, setFormData] = useState<Accommodation>(
    accommodation || {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      type: 'hotel',
      location: '',
      description: '',
      address: '',
      amenities: [],
      roomType: '',
      checkInTime: '14:00',
      checkOutTime: '11:00'
    }
  );

  const [amenityInput, setAmenityInput] = useState('');

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert(t('toursDetail.itinerary.accommodationForm.enterName'));
      return;
    }
    onSave(formData);
  };

  const addAmenity = () => {
    if (amenityInput.trim()) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenityInput.trim()]
      }));
      setAmenityInput('');
    }
  };

  const removeAmenity = (index: number) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className={styles.form}>
      <div className={styles.formHeader}>
        <h4>{accommodation ? t('toursDetail.itinerary.accommodationForm.edit') : t('toursDetail.itinerary.accommodationForm.add')}</h4>
      </div>

      <div className={styles.formContent}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.accommodationForm.name')}</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.accommodationForm.namePlaceholder')}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.labels.type')}</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className={styles.select}
            >
              <option value="hotel">{t('toursDetail.itinerary.accommodationTypes.hotel')}</option>
              <option value="hostel">{t('toursDetail.itinerary.accommodationTypes.hostel')}</option>
              <option value="lodge">{t('toursDetail.itinerary.accommodationTypes.lodge')}</option>
              <option value="resort">{t('toursDetail.itinerary.accommodationTypes.resort')}</option>
              <option value="camp">{t('toursDetail.itinerary.accommodationTypes.camp')}</option>
              <option value="guesthouse">{t('toursDetail.itinerary.accommodationTypes.guesthouse')}</option>
              <option value="apartment">{t('toursDetail.itinerary.accommodationTypes.apartment')}</option>
              <option value="other">{t('toursDetail.itinerary.accommodationTypes.other')}</option>
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.labels.description')}</label>
          <textarea
            value={formData.description || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className={styles.textarea}
            rows={2}
            placeholder={t('toursDetail.itinerary.accommodationForm.descriptionPlaceholder')}
          />
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.labels.location')}</label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
            className={styles.input}
            placeholder={t('toursDetail.itinerary.accommodationForm.locationPlaceholder')}
          />
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.labels.address')}</label>
          <input
            type="text"
            value={formData.address || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
            className={styles.input}
            placeholder={t('fullAddress')}
          />
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.accommodationForm.checkIn')}</label>
            <input
              type="time"
              value={formData.checkInTime || '14:00'}
              onChange={(e) => setFormData(prev => ({ ...prev, checkInTime: e.target.value }))}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.accommodationForm.checkOut')}</label>
            <input
              type="time"
              value={formData.checkOutTime || '11:00'}
              onChange={(e) => setFormData(prev => ({ ...prev, checkOutTime: e.target.value }))}
              className={styles.input}
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.accommodationForm.roomType')}</label>
          <input
            type="text"
            value={formData.roomType || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, roomType: e.target.value }))}
            className={styles.input}
            placeholder={t('toursDetail.itinerary.accommodationForm.roomTypePlaceholder')}
          />
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.accommodationForm.amenities')}</label>
          <div className={styles.amenityInput}>
            <input
              type="text"
              value={amenityInput}
              onChange={(e) => setAmenityInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addAmenity()}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.accommodationForm.amenitiesPlaceholder')}
            />
            <button onClick={addAmenity} className={styles.addBtn}>+</button>
          </div>
          {formData.amenities.length > 0 && (
            <div className={styles.amenityList}>
              {formData.amenities.map((amenity, index) => (
                <span key={index} className={styles.amenityTag}>
                  {amenity}
                  <button onClick={() => removeAmenity(index)}>×</button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.accommodationForm.website')}</label>
            <input
              type="url"
              value={formData.website || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
              className={styles.input}
              placeholder="https://..."
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.accommodationForm.contactInfo')}</label>
            <input
              type="text"
              value={formData.contactInfo || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, contactInfo: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.accommodationForm.contactInfoPlaceholder')}
            />
          </div>
        </div>
      </div>

      <div className={styles.formActions}>
        <Button onClick={onCancel} variant="secondary-dark" icon={<X className="h-4 w-4" />}>
          {t('cancel')}
        </Button>
        <Button onClick={handleSave} variant="primary" icon={<Save className="h-4 w-4" />}>
          {t('toursDetail.itinerary.accommodationForm.save')}
        </Button>
      </div>
    </div>
  );
};
