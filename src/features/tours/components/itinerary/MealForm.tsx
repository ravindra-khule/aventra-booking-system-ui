/**
 * Meal Form - Add/edit meals for itinerary days
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Meal } from '../../types/itinerary.types';
import { Button } from '../../../../shared/components/ui';
import { Save, X } from 'lucide-react';
import styles from './MealForm.module.css';

interface MealFormProps {
  meal?: Meal;
  onSave: (meal: Meal) => void;
  onCancel: () => void;
}

export const MealForm: React.FC<MealFormProps> = ({
  meal,
  onSave,
  onCancel
}) => {
  const { t } = useTranslation('admin');
  const [formData, setFormData] = useState<Meal>(
    meal || {
      id: Math.random().toString(36).substr(2, 9),
      type: 'breakfast',
      name: '',
      description: '',
      restaurant: '',
      location: '',
      included: true,
      dietaryOptions: []
    }
  );

  const [dietaryInput, setDietaryInput] = useState('');

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert(t('toursDetail.itinerary.mealForm.enterName'));
      return;
    }
    onSave(formData);
  };

  const addDietaryOption = () => {
    if (dietaryInput.trim()) {
      setFormData(prev => ({
        ...prev,
        dietaryOptions: [...(prev.dietaryOptions || []), dietaryInput.trim()]
      }));
      setDietaryInput('');
    }
  };

  const removeDietaryOption = (index: number) => {
    setFormData(prev => ({
      ...prev,
      dietaryOptions: (prev.dietaryOptions || []).filter((_, i) => i !== index)
    }));
  };

  return (
    <div className={styles.form}>
      <div className={styles.formHeader}>
        <h4>{meal ? t('toursDetail.itinerary.mealForm.edit') : t('toursDetail.itinerary.mealForm.add')}</h4>
      </div>

      <div className={styles.formContent}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.mealForm.type')}</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className={styles.select}
            >
              <option value="breakfast">{t('toursDetail.itinerary.mealTypes.breakfast')}</option>
              <option value="lunch">{t('toursDetail.itinerary.mealTypes.lunch')}</option>
              <option value="dinner">{t('toursDetail.itinerary.mealTypes.dinner')}</option>
              <option value="snack">{t('toursDetail.itinerary.mealTypes.snack')}</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.mealForm.name')}</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.mealForm.namePlaceholder')}
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.labels.description')}</label>
          <textarea
            value={formData.description || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className={styles.textarea}
            rows={2}
            placeholder={t('toursDetail.itinerary.mealForm.descriptionPlaceholder')}
          />
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.mealForm.restaurant')}</label>
            <input
              type="text"
              value={formData.restaurant || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, restaurant: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.mealForm.restaurantPlaceholder')}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{t('toursDetail.itinerary.mealForm.location')}</label>
            <input
              type="text"
              value={formData.location || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.mealForm.locationPlaceholder')}
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>{t('toursDetail.itinerary.mealForm.dietary')}</label>
          <div className={styles.dietaryInput}>
            <input
              type="text"
              value={dietaryInput}
              onChange={(e) => setDietaryInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addDietaryOption()}
              className={styles.input}
              placeholder={t('toursDetail.itinerary.mealForm.dietaryPlaceholder')}
            />
            <button onClick={addDietaryOption} className={styles.addBtn}>+</button>
          </div>
          {formData.dietaryOptions && formData.dietaryOptions.length > 0 && (
            <div className={styles.tagList}>
              {formData.dietaryOptions.map((option, index) => (
                <span key={index} className={styles.tag}>
                  {option}
                  <button onClick={() => removeDietaryOption(index)}>×</button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className={styles.checkbox}>
          <label>
            <input
              type="checkbox"
              checked={formData.included}
              onChange={(e) => setFormData(prev => ({ ...prev, included: e.target.checked }))}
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
          {t('toursDetail.itinerary.mealForm.save')}
        </Button>
      </div>
    </div>
  );
};
