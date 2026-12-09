import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Tag } from 'lucide-react';
import { CustomerGroup } from '../../types/group.types';
import { CustomerGroupService } from '../../services/group.service';
import { SmartGroupBuilder } from './SmartGroupBuilder';
import { useTranslation } from 'react-i18next';
import styles from '../styles/GroupForm.module.css';

interface GroupFormProps {
  group?: CustomerGroup | null;
  onClose: () => void;
  onSubmit: () => void;
}

export const GroupForm: React.FC<GroupFormProps> = ({
  group,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation('admin');
  const [formData, setFormData] = useState<Partial<CustomerGroup>>(
    group || {
      name: '',
      description: '',
      type: 'manual',
      memberIds: [],
      pricingRules: [],
      defaultDiscount: undefined,
      tags: [],
      color: '#3B82F6',
      isActive: true,
    }
  );
  const [selectedTab, setSelectedTab] = useState<
    'basic' | 'members' | 'pricing' | 'smart'
  >('basic');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.currentTarget;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && formData.tags) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: (prev.tags || []).filter((t) => t !== tag),
    }));
  };

  const handleDiscountChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.currentTarget;
    if (name === 'discountType') {
      setFormData((prev) => ({
        ...prev,
        defaultDiscount: {
          ...prev.defaultDiscount,
          type: value as 'percentage' | 'fixed',
        },
      }));
    } else if (name === 'discountValue') {
      setFormData((prev) => ({
        ...prev,
        defaultDiscount: {
          ...prev.defaultDiscount,
          value: parseFloat(value) || 0,
        },
      }));
    }
  };

  const handleSmartRulesChange = (rules: any) => {
    setFormData((prev) => ({
      ...prev,
      smartRules: rules,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!formData.name) {
        setError(t('groupsPage.groupNameRequired'));
        setLoading(false);
        return;
      }

      if (group?.id) {
        await CustomerGroupService.update(group.id, formData);
      } else {
        await CustomerGroupService.create(formData as any);
      }

      onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('groupsPage.failedToSaveGroup'));
      setLoading(false);
    }
  };

  const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

  return (
    <div className={styles['form-overlay']}>
      <div className={styles['form-dialog']}>
        {/* Header */}
        <div className={styles['form-header']}>
          <h2>{group ? t('editGroup') : t('groupsPage.createNewGroup')}</h2>
          <button className={styles['close-btn']} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className={styles['form-tabs']}>
          <button
            className={`${styles.tab} ${selectedTab === 'basic' ? styles.active : ''}`}
            onClick={() => setSelectedTab('basic')}
          >
            {t('groupsPage.basicInfo')}
          </button>
          <button
            className={`${styles.tab} ${selectedTab === 'members' ? styles.active : ''}`}
            onClick={() => setSelectedTab('members')}
          >
            {t('groupMembersHeader')}
          </button>
          {formData.type === 'smart' && (
            <button
              className={`${styles.tab} ${selectedTab === 'smart' ? styles.active : ''}`}
              onClick={() => setSelectedTab('smart')}
            >
              {t('groupsPage.smartRules')}
            </button>
          )}
          <button
            className={`${styles.tab} ${selectedTab === 'pricing' ? styles.active : ''}`}
            onClick={() => setSelectedTab('pricing')}
          >
            {t('groupsPage.pricing')}
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit}>
          <div className={styles['form-content']}>
            {/* Basic Info Tab */}
            {selectedTab === 'basic' && (
              <div className={styles['form-section']}>
                <div className={styles['form-group']}>
                  <label htmlFor="name">{t('groupsPage.groupName')} *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name || ''}
                    onChange={handleInputChange}
                    placeholder={t('groupsPage.groupNamePlaceholder')}
                    className={styles['form-input']}
                  />
                </div>

                <div className={styles['form-group']}>
                  <label htmlFor="description">{t('groupsPage.description')}</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description || ''}
                    onChange={handleInputChange}
                    placeholder={t('groupsPage.describeGroup')}
                    rows={3}
                    className={styles['form-input']}
                  />
                </div>

                <div className={styles['form-row']}>
                  <div className={styles['form-group']}>
                    <label htmlFor="type">{t('groupsPage.groupType')}</label>
                    <select
                      id="type"
                      name="type"
                      value={formData.type || 'manual'}
                      onChange={handleInputChange}
                      className={styles['form-input']}
                    >
                      <option value="manual">{t('groupsPage.manualSelectMembers')}</option>
                      <option value="smart">{t('groupsPage.smartRuleBased')}</option>
                    </select>
                  </div>

                  <div className={styles['form-group']}>
                    <label>{t('groupsPage.color')}</label>
                    <div className={styles['color-picker']}>
                      {colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className={`${styles['color-option']} ${
                            formData.color === color ? styles.selected : ''
                          }`}
                          style={{ backgroundColor: color }}
                          onClick={() =>
                            setFormData((prev) => ({ ...prev, color }))
                          }
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className={styles['form-group']}>
                  <label>{t('groupTagsHeader')}</label>
                  <div className={styles['tag-input']}>
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      placeholder={t('groupsPage.addTagPlaceholder')}
                      className={styles['form-input']}
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className={`${styles.btn} ${styles['btn-secondary']}`}
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className={styles['tags-list']}>
                    {(formData.tags || []).map((tag) => (
                      <div key={tag} className={styles['tag-item']}>
                        <Tag size={14} />
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className={styles['remove-tag']}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={styles['form-group']}>
                  <label className={styles['checkbox-label']}>
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive ?? true}
                      onChange={handleInputChange}
                    />
                    <span>{t('active')}</span>
                  </label>
                </div>
              </div>
            )}

            {/* Members Tab */}
            {selectedTab === 'members' && (
              <div className={styles['form-section']}>
                {formData.type === 'manual' ? (
                  <div className={styles['info-box']}>
                    <p>
                      {t('groupsPage.manualGroupsInfo')}
                    </p>
                    <p>
                      <em>
                        {t('groupsPage.memberSelectionComing')}
                      </em>
                    </p>
                  </div>
                ) : (
                  <div className={styles['info-box']}>
                    <p>
                      {t('groupsPage.smartGroupsInfo')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Smart Rules Tab */}
            {selectedTab === 'smart' && formData.type === 'smart' && (
              <div className={styles['form-section']}>
                <SmartGroupBuilder
                  rules={formData.smartRules || []}
                  onChange={handleSmartRulesChange}
                />
              </div>
            )}

            {/* Pricing Tab */}
            {selectedTab === 'pricing' && (
              <div className={styles['form-section']}>
                <div className={styles['form-group']}>
                  <label>{t('groupsPage.defaultDiscount')}</label>
                  <div className={styles['form-row']}>
                    <div className={`${styles['form-group']} ${styles['flex-1']}`}>
                      <label htmlFor="discountType">{t('type')}</label>
                      <select
                        id="discountType"
                        name="discountType"
                        value={formData.defaultDiscount?.type || 'percentage'}
                        onChange={handleDiscountChange}
                        className={styles['form-input']}
                      >
                        <option value="percentage">{t('percentage')} (%)</option>
                        <option value="fixed">{t('fixedAmount')}</option>
                      </select>
                    </div>

                    <div className={`${styles['form-group']} ${styles['flex-1']}`}>
                      <label htmlFor="discountValue">{t('value')}</label>
                      <input
                        type="number"
                        id="discountValue"
                        name="discountValue"
                        value={formData.defaultDiscount?.value || ''}
                        onChange={handleDiscountChange}
                        placeholder="0"
                        min="0"
                        className={styles['form-input']}
                      />
                    </div>
                  </div>
                </div>

                <div className={styles['info-box']}>
                  <p>
                    {t('groupsPage.discountInfo')}
                  </p>
                  <p>
                    <em>
                      {t('groupsPage.tourPricingRulesInfo')}
                    </em>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && <div className={styles['error-message']}>{error}</div>}

          {/* Footer */}
          <div className={styles['form-footer']}>
            <button type="button" onClick={onClose} className={`${styles.btn} ${styles['btn-secondary']}`}>
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`${styles.btn} ${styles['btn-primary']}`}
            >
              {loading ? t('groupsPage.saving') : t('groupsPage.saveGroup')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
