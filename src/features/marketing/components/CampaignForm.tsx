/**
 * Campaign Form Component
 * Main form for creating and editing campaigns
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, MessageSquare, Share2, Clock, AlertCircle, CheckCircle, Plus, X } from 'lucide-react';
import {
  Campaign,
  CampaignChannel,
  CampaignRequest,
  AudienceSegment,
  CampaignTemplate,
  EmailTemplateContent,
  SMSTemplateContent,
  SocialTemplateContent,
} from '../types/campaign.types';
import { useCampaignContext } from '../context/CampaignContext';
import styles from './CampaignForm.module.css';

interface CampaignFormProps {
  campaign?: Campaign;
  onSubmit: (data: CampaignRequest) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export const CampaignForm: React.FC<CampaignFormProps> = ({
  campaign,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t } = useTranslation('admin');
  const { segments, templates, loadSegments, loadTemplates } = useCampaignContext();

  const [formData, setFormData] = useState<Partial<CampaignRequest>>({
    name: campaign?.name || '',
    description: campaign?.description || '',
    channels: campaign?.channels || [CampaignChannel.EMAIL],
    templateId: campaign?.templateId,
    audienceSegments: campaign?.audienceSegments.map(s => s.id) || [],
    startDate: campaign?.startDate || new Date(),
    endDate: campaign?.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    emailContent: campaign?.emailContent,
    smsContent: campaign?.smsContent,
    socialContent: campaign?.socialContent,
    hasABTest: campaign?.hasABTest || false,
    notes: campaign?.notes || '',
  });

  const [selectedTemplate, setSelectedTemplate] = useState<CampaignTemplate | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'basic' | 'channels' | 'segments' | 'scheduling'>('basic');

  useEffect(() => {
    loadSegments();
    loadTemplates();
  }, [loadSegments, loadTemplates]);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleChannelToggle = (channel: CampaignChannel) => {
    const channels = formData.channels || [];
    const updated = channels.includes(channel)
      ? channels.filter(c => c !== channel)
      : [...channels, channel];
    handleChange('channels', updated);
  };

  const handleSegmentToggle = (segmentId: string) => {
    const segments = formData.audienceSegments || [];
    const updated = segments.includes(segmentId)
      ? segments.filter(s => s !== segmentId)
      : [...segments, segmentId];
    handleChange('audienceSegments', updated);
  };

  const handleTemplateSelect = async (template: CampaignTemplate) => {
    setSelectedTemplate(template);
    handleChange('templateId', template.id);

    // Apply template content
    if (template.emailTemplate && formData.channels?.includes(CampaignChannel.EMAIL)) {
      handleChange('emailContent', template.emailTemplate);
    }
    if (template.smsTemplate && formData.channels?.includes(CampaignChannel.SMS)) {
      handleChange('smsContent', template.smsTemplate);
    }
    if (template.socialTemplate && formData.channels?.includes(CampaignChannel.SOCIAL_MEDIA)) {
      handleChange('socialContent', template.socialTemplate);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = t('marketingPage.campaigns.form.errors.nameRequired');
    }
    if (!formData.channels || formData.channels.length === 0) {
      newErrors.channels = t('marketingPage.campaigns.form.errors.channelRequired');
    }
    if (!formData.audienceSegments || formData.audienceSegments.length === 0) {
      newErrors.segments = t('marketingPage.campaigns.form.errors.segmentRequired');
    }
    if (!formData.startDate) {
      newErrors.startDate = t('marketingPage.campaigns.form.errors.startRequired');
    }
    if (!formData.endDate) {
      newErrors.endDate = t('marketingPage.campaigns.form.errors.endRequired');
    }
    if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
      newErrors.dates = t('marketingPage.campaigns.form.errors.dateOrder');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData as CampaignRequest);
    } catch (error) {
      setErrors({
        submit: error instanceof Error ? error.message : t('marketingPage.campaigns.form.errors.submitFailed'),
      });
    }
  };

  const channelIcons = {
    [CampaignChannel.EMAIL]: <Mail className={styles.icon} />,
    [CampaignChannel.SMS]: <MessageSquare className={styles.icon} />,
    [CampaignChannel.SOCIAL_MEDIA]: <Share2 className={styles.icon} />,
    [CampaignChannel.PUSH_NOTIFICATION]: <AlertCircle className={styles.icon} />,
  };

  return (
    <div className={styles.container}>
      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Tabs */}
        <div className={styles.tabsContainer}>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'basic' ? styles.active : ''}`}
            onClick={() => setActiveTab('basic')}
          >
            {t('marketingPage.campaigns.form.tabs.basic')}
          </button>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'channels' ? styles.active : ''}`}
            onClick={() => setActiveTab('channels')}
          >
            {t('marketingPage.campaigns.form.tabs.channels')}
          </button>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'segments' ? styles.active : ''}`}
            onClick={() => setActiveTab('segments')}
          >
            {t('marketingPage.campaigns.form.tabs.audience')}
          </button>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'scheduling' ? styles.active : ''}`}
            onClick={() => setActiveTab('scheduling')}
          >
            {t('marketingPage.campaigns.form.tabs.schedule')}
          </button>
        </div>

        {/* Basic Info Tab */}
        {activeTab === 'basic' && (
          <div className={styles.tabContent}>
            <div className={styles.formGroup}>
              <label htmlFor="name">{t('marketingPage.campaigns.form.campaignName')} *</label>
              <input
                id="name"
                type="text"
                value={formData.name || ''}
                onChange={e => handleChange('name', e.target.value)}
                placeholder={t('marketingPage.campaigns.form.namePlaceholder')}
                className={`${styles.input} ${errors.name ? styles.error : ''}`}
              />
              {errors.name && <span className={styles.errorText}>{errors.name}</span>}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="description">{t('marketingPage.common.description')}</label>
              <textarea
                id="description"
                value={formData.description || ''}
                onChange={e => handleChange('description', e.target.value)}
                placeholder={t('marketingPage.campaigns.form.descriptionPlaceholder')}
                rows={4}
                className={styles.textarea}
              />
            </div>

            <div className={styles.formGroup}>
              <label>{t('marketingPage.campaigns.form.campaignTemplate')}</label>
              <div className={styles.templateGrid}>
                {templates.map(template => (
                  <button
                    key={template.id}
                    type="button"
                    className={`${styles.templateCard} ${
                      selectedTemplate?.id === template.id ? styles.selected : ''
                    }`}
                    onClick={() => handleTemplateSelect(template)}
                  >
                    {template.thumbnail && (
                      <img src={template.thumbnail} alt={template.name} className={styles.thumbnail} />
                    )}
                    <div>
                      <h4>{template.name}</h4>
                      <p>{template.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="notes">{t('notes')}</label>
              <textarea
                id="notes"
                value={formData.notes || ''}
                onChange={e => handleChange('notes', e.target.value)}
                placeholder={t('marketingPage.campaigns.form.notesPlaceholder')}
                rows={3}
                className={styles.textarea}
              />
            </div>
          </div>
        )}

        {/* Channels Tab */}
        {activeTab === 'channels' && (
          <div className={styles.tabContent}>
            <h3 className={styles.sectionTitle}>{t('marketingPage.campaigns.form.selectChannels')}</h3>
            <div className={styles.channelsGrid}>
              {Object.values(CampaignChannel).map(channel => (
                <label key={channel} className={styles.channelOption}>
                  <input
                    type="checkbox"
                    checked={formData.channels?.includes(channel) || false}
                    onChange={() => handleChannelToggle(channel)}
                  />
                  <span className={styles.channelLabel}>
                    {channelIcons[channel]}
                    {t(`marketingPage.campaigns.channelLabels.${channel}`, {
                      defaultValue: channel,
                    })}
                  </span>
                </label>
              ))}
            </div>
            {errors.channels && <span className={styles.errorText}>{errors.channels}</span>}

            {/* Channel-specific content */}
            {formData.channels?.includes(CampaignChannel.EMAIL) && (
              <div className={styles.channelContent}>
                <h4>{t('marketingPage.campaigns.form.emailContent')}</h4>
                <div className={styles.formGroup}>
                  <label htmlFor="emailSubject">{t('marketingPage.campaigns.form.subjectLine')}</label>
                  <input
                    id="emailSubject"
                    type="text"
                    value={formData.emailContent?.subject || ''}
                    onChange={e => handleChange('emailContent', {
                      ...formData.emailContent,
                      subject: e.target.value,
                    })}
                    placeholder={t('emailSubject')}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="emailHtml">{t('marketingPage.campaigns.form.htmlContent')}</label>
                  <textarea
                    id="emailHtml"
                    value={formData.emailContent?.htmlContent || ''}
                    onChange={e => handleChange('emailContent', {
                      ...formData.emailContent,
                      htmlContent: e.target.value,
                    })}
                    placeholder={t('marketingPage.campaigns.form.htmlPlaceholder')}
                    rows={6}
                    className={styles.textarea}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="emailCta">{t('marketingPage.campaigns.form.ctaText')}</label>
                  <input
                    id="emailCta"
                    type="text"
                    value={formData.emailContent?.ctaButtonText || ''}
                    onChange={e => handleChange('emailContent', {
                      ...formData.emailContent,
                      ctaButtonText: e.target.value,
                    })}
                    placeholder={t('marketingPage.campaigns.form.ctaTextPlaceholder')}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="emailCtaUrl">{t('marketingPage.campaigns.form.ctaUrl')}</label>
                  <input
                    id="emailCtaUrl"
                    type="url"
                    value={formData.emailContent?.ctaButtonUrl || ''}
                    onChange={e => handleChange('emailContent', {
                      ...formData.emailContent,
                      ctaButtonUrl: e.target.value,
                    })}
                    placeholder="https://..."
                    className={styles.input}
                  />
                </div>
              </div>
            )}

            {formData.channels?.includes(CampaignChannel.SMS) && (
              <div className={styles.channelContent}>
                <h4>{t('marketingPage.campaigns.form.smsContent')}</h4>
                <div className={styles.formGroup}>
                  <label htmlFor="smsMessage">{t('message')}</label>
                  <textarea
                    id="smsMessage"
                    value={formData.smsContent?.message || ''}
                    onChange={e => {
                      const message = e.target.value;
                      handleChange('smsContent', {
                        ...formData.smsContent,
                        message,
                        characterCount: message.length,
                      });
                    }}
                    placeholder={t('marketingPage.campaigns.form.smsPlaceholder')}
                    rows={3}
                    maxLength={160}
                    className={styles.textarea}
                  />
                  <small>
                    {t('marketingPage.campaigns.form.charCount', {
                      count: formData.smsContent?.characterCount || 0,
                    })}
                  </small>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Segments Tab */}
        {activeTab === 'segments' && (
          <div className={styles.tabContent}>
            <h3 className={styles.sectionTitle}>{t('marketingPage.campaigns.form.selectSegments')}</h3>
            <div className={styles.segmentsList}>
              {segments.map(segment => (
                <label key={segment.id} className={styles.segmentOption}>
                  <input
                    type="checkbox"
                    checked={formData.audienceSegments?.includes(segment.id) || false}
                    onChange={() => handleSegmentToggle(segment.id)}
                  />
                  <div className={styles.segmentInfo}>
                    <span className={styles.segmentName}>{segment.name}</span>
                    <span className={styles.segmentCount}>
                      {t('marketingPage.campaigns.form.customersCount', {
                        count: segment.customerCount,
                      })}
                    </span>
                    <p>{segment.description}</p>
                  </div>
                </label>
              ))}
            </div>
            {errors.segments && <span className={styles.errorText}>{errors.segments}</span>}
          </div>
        )}

        {/* Scheduling Tab */}
        {activeTab === 'scheduling' && (
          <div className={styles.tabContent}>
            <div className={styles.formGroup}>
              <label htmlFor="startDate">{t('marketingPage.campaigns.form.startDateLabel')} *</label>
              <input
                id="startDate"
                type="datetime-local"
                value={formData.startDate ? new Date(formData.startDate).toISOString().slice(0, 16) : ''}
                onChange={e => handleChange('startDate', new Date(e.target.value))}
                className={`${styles.input} ${errors.startDate ? styles.error : ''}`}
              />
              {errors.startDate && <span className={styles.errorText}>{errors.startDate}</span>}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="endDate">{t('marketingPage.campaigns.form.endDateLabel')} *</label>
              <input
                id="endDate"
                type="datetime-local"
                value={formData.endDate ? new Date(formData.endDate).toISOString().slice(0, 16) : ''}
                onChange={e => handleChange('endDate', new Date(e.target.value))}
                className={`${styles.input} ${errors.endDate ? styles.error : ''}`}
              />
              {errors.endDate && <span className={styles.errorText}>{errors.endDate}</span>}
            </div>

            {errors.dates && <span className={styles.errorText}>{errors.dates}</span>}

            <div className={styles.formGroup}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={formData.hasABTest || false}
                  onChange={e => handleChange('hasABTest', e.target.checked)}
                />
                <span>{t('marketingPage.campaigns.form.enableAB')}</span>
              </label>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className={styles.formActions}>
          {errors.submit && <span className={styles.errorText}>{errors.submit}</span>}
          <button type="button" onClick={onCancel} className={styles.cancelButton}>
            {t('cancel')}
          </button>
          <button type="submit" disabled={isLoading} className={styles.submitButton}>
            {isLoading
              ? t('marketingPage.common.saving')
              : campaign
                ? t('marketingPage.campaigns.form.updateCampaign')
                : t('marketingPage.campaigns.form.createCampaign')}
          </button>
        </div>
      </form>
    </div>
  );
};
