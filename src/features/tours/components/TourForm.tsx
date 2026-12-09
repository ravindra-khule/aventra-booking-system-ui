import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Tour, TourStatus, TourDifficulty, TourCategory, TourTag } from '../types/tour.types';
import { Guide } from '../../people/types/people.types';
import { GuideService } from '../../people/services/guide.service';
import { Button } from '../../../shared/components/ui';
import { getActiveCurrency, SUPPORTED_CURRENCIES } from '../../../shared/utils';
import { X, Plus, Trash2, Upload } from 'lucide-react';
import './TourForm.css';

interface TourFormProps {
  initialTour?: Tour;
  categories: TourCategory[];
  tags: TourTag[];
  onSubmit: (tour: Tour) => Promise<void>;
  onCancel: () => void;
}

export const TourForm: React.FC<TourFormProps> = ({
  initialTour,
  categories,
  tags,
  onSubmit,
  onCancel
}) => {
  const [formData, setFormData] = useState<Partial<Tour>>(
    initialTour || {
      title: '',
      slug: '',
      shortDescription: '',
      description: '',
      status: TourStatus.ACTIVE,
      price: 0,
      depositPrice: 0,
      currency: getActiveCurrency(),
      durationDays: 0,
      difficulty: TourDifficulty.MODERATE,
      location: '',
      country: '',
      region: '',
      maxCapacity: 0,
      minCapacity: 0,
      availableSpots: 0,
      nextDate: '',
      imageUrl: '',
      images: [],
      categories: [],
      tags: [],
      highlights: [],
      itinerary: [],
      includedItems: [],
      excludedItems: [],
      requirements: [],
      translations: [],
      defaultLanguage: 'sv',
      seoTitle: '',
      seoDescription: '',
      seoKeywords: [],
      isFeatured: false,
      allowWaitlist: true,
      autoConfirm: false,
      requireApproval: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  );

  const { t } = useTranslation('admin');
  const [activeTab, setActiveTab] = useState<'basic' | 'pricing' | 'settings'>('basic');
  const [isLoading, setIsLoading] = useState(false);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [newHighlight, setNewHighlight] = useState('');
  const [newIncluded, setNewIncluded] = useState('');
  const [newExcluded, setNewExcluded] = useState('');
  const [newRequirement, setNewRequirement] = useState('');

  useEffect(() => {
    GuideService.getAll('active').then(setGuides).catch(() => setGuides([]));
  }, []);

  useEffect(() => {
    // Auto-generate slug from title
    if (formData.title) {
      const slug = formData.title
        .toLowerCase()
        .replace(/[åä]/g, 'a')
        .replace(/ö/g, 'o')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setFormData(prev => ({ ...prev, slug }));
    }
  }, [formData.title]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddHighlight = () => {
    if (newHighlight.trim()) {
      setFormData(prev => ({
        ...prev,
        highlights: [...(prev.highlights || []), newHighlight.trim()]
      }));
      setNewHighlight('');
    }
  };

  const handleRemoveHighlight = (index: number) => {
    setFormData(prev => ({
      ...prev,
      highlights: prev.highlights?.filter((_, i) => i !== index) || []
    }));
  };

  const handleAddIncluded = () => {
    if (newIncluded.trim()) {
      setFormData(prev => ({
        ...prev,
        includedItems: [...(prev.includedItems || []), newIncluded.trim()]
      }));
      setNewIncluded('');
    }
  };

  const handleRemoveIncluded = (index: number) => {
    setFormData(prev => ({
      ...prev,
      includedItems: prev.includedItems?.filter((_, i) => i !== index) || []
    }));
  };

  const handleAddExcluded = () => {
    if (newExcluded.trim()) {
      setFormData(prev => ({
        ...prev,
        excludedItems: [...(prev.excludedItems || []), newExcluded.trim()]
      }));
      setNewExcluded('');
    }
  };

  const handleRemoveExcluded = (index: number) => {
    setFormData(prev => ({
      ...prev,
      excludedItems: prev.excludedItems?.filter((_, i) => i !== index) || []
    }));
  };

  const handleAddRequirement = () => {
    if (newRequirement.trim()) {
      setFormData(prev => ({
        ...prev,
        requirements: [...(prev.requirements || []), newRequirement.trim()]
      }));
      setNewRequirement('');
    }
  };

  const handleRemoveRequirement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements?.filter((_, i) => i !== index) || []
    }));
  };

  const handleCategoryToggle = (categoryId: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories?.includes(categoryId)
        ? prev.categories.filter(id => id !== categoryId)
        : [...(prev.categories || []), categoryId]
    }));
  };

  const handleTagToggle = (tagId: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.includes(tagId)
        ? prev.tags.filter(id => id !== tagId)
        : [...(prev.tags || []), tagId]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(formData as Tour);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="tour-form-wrapper">
      <div className="tour-form-container">
        {/* Header */}
        <div className="tour-form-header">
          <h2>{initialTour ? t('editTour') : t('toursPage.form.createNewTour')}</h2>
          <button onClick={onCancel} className="close-btn">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="tour-form-tabs">
          <button
            onClick={() => setActiveTab('basic')}
            className={`tab ${activeTab === 'basic' ? 'active' : ''}`}
          >
            {t('toursPage.form.tabs.basic')}
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={`tab ${activeTab === 'pricing' ? 'active' : ''}`}
          >
            {t('toursPage.form.tabs.pricing')}
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
          >
            {t('settings')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="tour-form">
          {/* BASIC INFO TAB */}
          {activeTab === 'basic' && (
            <div className="tab-content">
              <div className="form-section">
                <h3>{t('toursPage.form.basicInformation')}</h3>

                <div className="form-group">
                  <label>{t('toursPage.form.tourTitle')} *</label>
                  <input
                    type="text"
                    value={formData.title || ''}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder={t('toursPage.form.tourTitlePlaceholder')}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{t('toursPage.form.slug')} *</label>
                  <input
                    type="text"
                    value={formData.slug || ''}
                    onChange={(e) => handleInputChange('slug', e.target.value)}
                    placeholder={t('toursPage.form.slugPlaceholder')}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label>{t('toursPage.form.shortDescription')} *</label>
                  <textarea
                    value={formData.shortDescription || ''}
                    onChange={(e) => handleInputChange('shortDescription', e.target.value)}
                    placeholder={t('toursPage.form.shortDescriptionPlaceholder')}
                    rows={2}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{t('toursPage.form.fullDescription')} *</label>
                  <textarea
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder={t('toursPage.form.fullDescriptionPlaceholder')}
                    rows={4}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>{t('toursPage.form.primaryImageUrl')}</label>
                    <input
                      type="url"
                      value={formData.imageUrl || ''}
                      onChange={(e) => handleInputChange('imageUrl', e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  {formData.imageUrl && (
                    <div className="image-preview">
                      <img 
                        src={formData.imageUrl} 
                        alt={t('toursPage.form.imagePreviewAlt')}
                        onError={(e) => {
                          const img = e.currentTarget;
                          img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="600"%3E%3Crect fill="%23ddd" width="800" height="600"/%3E%3Ctext x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="24" font-family="sans-serif" fill="%23666"%3ETour Image%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>{t('locationHeader')} *</label>
                    <input
                      type="text"
                      value={formData.location || ''}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder={t('toursPage.form.locationPlaceholder')}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('country')} *</label>
                    <input
                      type="text"
                      value={formData.country || ''}
                      onChange={(e) => handleInputChange('country', e.target.value)}
                      placeholder={t('toursPage.form.countryPlaceholder')}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('toursPage.form.region')}</label>
                    <input
                      type="text"
                      value={formData.region || ''}
                      onChange={(e) => handleInputChange('region', e.target.value)}
                      placeholder={t('toursPage.form.regionPlaceholder')}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>{t('toursPage.form.durationDays')} *</label>
                    <input
                      type="number"
                      value={formData.durationDays || 0}
                      onChange={(e) => handleInputChange('durationDays', parseInt(e.target.value))}
                      min="1"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('difficultyHeader')} *</label>
                    <select
                      value={formData.difficulty || TourDifficulty.MODERATE}
                      onChange={(e) => handleInputChange('difficulty', e.target.value)}
                    >
                      <option value={TourDifficulty.EASY}>{t('toursPage.difficulty.easy')}</option>
                      <option value={TourDifficulty.MODERATE}>{t('toursPage.difficulty.moderate')}</option>
                      <option value={TourDifficulty.HARD}>{t('toursPage.difficulty.hard')}</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>{t('status')}</label>
                    <select
                        value={formData.status || TourStatus.ACTIVE}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                    >
                      <option value={TourStatus.DRAFT}>{t('toursPage.status.DRAFT')}</option>
                      <option value={TourStatus.ACTIVE}>{t('toursPage.status.ACTIVE')}</option>
                      <option value={TourStatus.INACTIVE}>{t('toursPage.status.INACTIVE')}</option>
                      <option value={TourStatus.ARCHIVED}>{t('toursPage.status.ARCHIVED')}</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>{t('toursPage.form.assignedGuide')}</label>
                    <select
                      value={formData.guideId || ''}
                      onChange={(e) => handleInputChange('guideId', e.target.value || null)}
                    >
                      <option value="">{t('toursPage.form.noGuideAssigned')}</option>
                      {guides.map(g => (
                        <option key={g.id} value={g.id}>
                          {g.name}{g.title ? ` — ${g.title}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Categories & Tags */}
              <div className="form-section">
                <h3>{t('toursPage.form.categories')}</h3>
                <div className="checkbox-group">
                  {categories.map(cat => (
                    <label key={cat.id} className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={formData.categories?.includes(cat.id) || false}
                        onChange={() => handleCategoryToggle(cat.id)}
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-section">
                <h3>{t('toursPage.form.tags')}</h3>
                <div className="checkbox-group">
                  {tags.map(tag => (
                    <label key={tag.id} className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={formData.tags?.includes(tag.id) || false}
                        onChange={() => handleTagToggle(tag.id)}
                      />
                      <span>{tag.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* You may add other sections here if needed. */}

          {/* PRICING & CAPACITY TAB */}
          {activeTab === 'pricing' && (
            <div className="tab-content">
              <div className="form-section">
                <h3>{t('toursPage.form.pricing')}</h3>

                <div className="form-row">
                  <div className="form-group">
                    <label>{t('toursPage.form.pricePerPerson')} ({formData.currency || getActiveCurrency()}) *</label>
                    <input
                      type="number"
                      value={formData.price || 0}
                      onChange={(e) => handleInputChange('price', parseInt(e.target.value))}
                      min="0"
                      step="100"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('toursPage.form.depositPrice')} ({formData.currency || getActiveCurrency()}) *</label>
                    <input
                      type="number"
                      value={formData.depositPrice || 0}
                      onChange={(e) => handleInputChange('depositPrice', parseInt(e.target.value))}
                      min="0"
                      step="100"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('toursPage.form.currency')}</label>
                    <select
                      value={formData.currency || getActiveCurrency()}
                      onChange={(e) => handleInputChange('currency', e.target.value)}
                    >
                      {SUPPORTED_CURRENCIES.map((curr) => (
                        <option key={curr.code} value={curr.code}>{curr.code}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>{t('capacityHeader')}</h3>

                <div className="form-row">
                  <div className="form-group">
                    <label>{t('toursPage.form.maxCapacity')} *</label>
                    <input
                      type="number"
                      value={formData.maxCapacity || 0}
                      onChange={(e) => handleInputChange('maxCapacity', parseInt(e.target.value))}
                      min="1"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('toursPage.form.minCapacity')} *</label>
                    <input
                      type="number"
                      value={formData.minCapacity || 0}
                      onChange={(e) => handleInputChange('minCapacity', parseInt(e.target.value))}
                      min="1"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('toursPage.form.availableSpots')} *</label>
                    <input
                      type="number"
                      value={formData.availableSpots || 0}
                      onChange={(e) => handleInputChange('availableSpots', parseInt(e.target.value))}
                      min="0"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>{t('toursPage.form.nextDepartureDate')} *</label>
                  <input
                    type="date"
                    value={formData.nextDate || ''}
                    onChange={(e) => handleInputChange('nextDate', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="tab-content">
              <div className="form-section">
                <h3>{t('toursPage.form.tourSettings')}</h3>

                <div className="checkbox-group">
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured || false}
                      onChange={(e) => handleInputChange('isFeatured', e.target.checked)}
                    />
                    <span>{t('toursPage.form.featuredTour')}</span>
                  </label>

                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.allowWaitlist || false}
                      onChange={(e) => handleInputChange('allowWaitlist', e.target.checked)}
                    />
                    <span>{t('toursPage.form.allowWaitlist')}</span>
                  </label>

                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.autoConfirm || false}
                      onChange={(e) => handleInputChange('autoConfirm', e.target.checked)}
                    />
                    <span>{t('toursPage.form.autoConfirmBookings')}</span>
                  </label>

                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.requireApproval || false}
                      onChange={(e) => handleInputChange('requireApproval', e.target.checked)}
                    />
                    <span>{t('toursPage.form.requireApproval')}</span>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>{t('toursPage.form.defaultLanguage')}</h3>
                <select
                  value={formData.defaultLanguage || 'sv'}
                  onChange={(e) => handleInputChange('defaultLanguage', e.target.value)}
                >
                  <option value="sv">{t('toursPage.form.swedish')}</option>
                  <option value="en">{t('toursPage.form.english')}</option>
                </select>
              </div>

              <div className="form-section">
                <h3>{t('toursPage.form.seo')}</h3>

                <div className="form-group">
                  <label>{t('toursPage.form.seoTitle')}</label>
                  <input
                    type="text"
                    value={formData.seoTitle || ''}
                    onChange={(e) => handleInputChange('seoTitle', e.target.value)}
                    placeholder={t('toursPage.form.seoTitlePlaceholder')}
                    maxLength={255}
                  />
                  <small className="text-gray-500">
                    {t('toursPage.form.seoTitleHelp', { count: formData.seoTitle?.length || 0 })}
                  </small>
                </div>

                <div className="form-group">
                  <label>{t('toursPage.form.seoDescription')}</label>
                  <textarea
                    value={formData.seoDescription || ''}
                    onChange={(e) => handleInputChange('seoDescription', e.target.value)}
                    placeholder={t('toursPage.form.seoDescriptionPlaceholder')}
                    rows={3}
                  />
                  <small className="text-gray-500">
                    {t('toursPage.form.seoDescriptionHelp', { count: formData.seoDescription?.length || 0 })}
                  </small>
                </div>

                <div className="form-group">
                  <label>{t('toursPage.form.seoKeywords')}</label>
                  <input
                    type="text"
                    value={(formData.seoKeywords || []).join(', ')}
                    onChange={(e) =>
                      handleInputChange(
                        'seoKeywords',
                        e.target.value.split(',').map((k) => k.trim()).filter(Boolean)
                      )
                    }
                    placeholder={t('toursPage.form.seoKeywordsPlaceholder')}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="tour-form-footer">
            <Button variant="secondary-dark" onClick={onCancel} disabled={isLoading}>
              {t('cancel')}
            </Button>
            <Button variant="primary" type="submit" disabled={isLoading}>
              {isLoading ? t('toursPage.form.saving') : (initialTour ? t('toursPage.form.updateTour') : t('createTour'))}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
