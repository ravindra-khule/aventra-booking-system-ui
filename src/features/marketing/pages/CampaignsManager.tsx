/**
 * Campaigns Manager Page
 * Main page for managing all marketing campaigns
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Filter, MoreVertical } from 'lucide-react';
import {
  Campaign,
  CampaignStatus,
  CampaignChannel,
  CampaignRequest,
} from '../types/campaign.types';
import { useCampaignContext } from '../context/CampaignContext';
import { CampaignForm } from '../components/CampaignForm';
import { CampaignList } from '../components/CampaignList';
import { CampaignAnalyticsDashboard } from '../components/CampaignAnalytics';
import styles from '../components/CampaignsManager.module.css';

type ViewMode = 'list' | 'details' | 'create' | 'edit' | 'analytics';

export const CampaignsManager: React.FC = () => {
  const { t } = useTranslation('admin');
  const {
    campaigns,
    selectedCampaign,
    campaignLoading,
    campaignError,
    currentPage,
    totalPages,
    loadCampaigns,
    getCampaignById,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    setSelectedCampaign,
  } = useCampaignContext();

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CampaignStatus | 'ALL'>('ALL');
  const [channelFilter, setChannelFilter] = useState<CampaignChannel | 'ALL'>('ALL');
  const [isFormLoading, setIsFormLoading] = useState(false);

  useEffect(() => {
    loadCampaigns({
      status:
        statusFilter === 'ALL' ? undefined : [statusFilter as CampaignStatus],
      channels: channelFilter === 'ALL' ? undefined : [channelFilter as CampaignChannel],
      searchTerm: searchTerm || undefined,
    });
  }, [searchTerm, statusFilter, channelFilter, loadCampaigns]);

  const handleCreateCampaign = async (data: CampaignRequest) => {
    setIsFormLoading(true);
    try {
      const newCampaign = await createCampaign(data);
      setViewMode('list');
      // Show success notification
      console.log('Campaign created successfully', newCampaign);
    } catch (error) {
      console.error('Error creating campaign:', error);
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleUpdateCampaign = async (data: CampaignRequest) => {
    if (!selectedCampaign) return;

    setIsFormLoading(true);
    try {
      await updateCampaign(selectedCampaign.id, data);
      setViewMode('list');
      console.log('Campaign updated successfully');
    } catch (error) {
      console.error('Error updating campaign:', error);
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleEditCampaign = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setViewMode('edit');
  };

  const handleSelectCampaign = async (campaign: Campaign) => {
    const fullCampaign = await getCampaignById(campaign.id);
    setSelectedCampaign(fullCampaign);
    setViewMode('details');
  };

  const handleDeleteCampaign = async (id: string) => {
    try {
      await deleteCampaign(id);
      setViewMode('list');
      console.log('Campaign deleted successfully');
    } catch (error) {
      console.error('Error deleting campaign:', error);
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1>{t('marketingCampaignsTitle')}</h1>
          <p>{t('marketingPage.campaigns.subtitle')}</p>
        </div>
        {viewMode === 'list' && (
          <button
            className={styles.createBtn}
            onClick={() => {
              setSelectedCampaign(null);
              setViewMode('create');
            }}
          >
            <Plus className={styles.icon} />
            {t('marketingPage.campaigns.newCampaign')}
          </button>
        )}
      </div>

      {/* Error Message */}
      {campaignError && (
        <div className={styles.errorBanner}>
          <p>{campaignError}</p>
        </div>
      )}

      {/* View: List */}
      {viewMode === 'list' && (
        <div className={styles.listView}>
          {/* Filters */}
          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <Search className={styles.searchIcon} />
              <input
                type="text"
                placeholder={t('marketingPage.campaigns.searchPlaceholder')}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            <div className={styles.filterGroup}>
              <Filter className={styles.filterIcon} />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className={styles.filterSelect}
              >
                <option value="ALL">{t('allStatus')}</option>
                {Object.values(CampaignStatus).map((status) => (
                  <option key={status} value={status}>
                    {t(`marketingPage.campaigns.statusLabels.${status}`, {
                      defaultValue: status,
                    })}
                  </option>
                ))}
              </select>

              <select
                value={channelFilter}
                onChange={e => setChannelFilter(e.target.value as any)}
                className={styles.filterSelect}
              >
                <option value="ALL">{t('marketingPage.campaigns.allChannels')}</option>
                {Object.values(CampaignChannel).map((channel) => (
                  <option key={channel} value={channel}>
                    {t(`marketingPage.campaigns.channelLabels.${channel}`, {
                      defaultValue: channel,
                    })}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Campaign List */}
          <CampaignList
            campaigns={campaigns}
            onEdit={handleEditCampaign}
            onDelete={handleDeleteCampaign}
            onSelect={handleSelectCampaign}
            isLoading={campaignLoading}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                disabled={currentPage === 1}
                onClick={() => loadCampaigns({}, currentPage - 1)}
                className={styles.paginationBtn}
              >
                {t('paginationPrevious')}
              </button>
              <span className={styles.pageInfo}>
                {t('marketingPage.campaigns.pageInfo', {
                  current: currentPage,
                  total: totalPages,
                })}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => loadCampaigns({}, currentPage + 1)}
                className={styles.paginationBtn}
              >
                {t('paginationNext')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* View: Create Campaign */}
      {viewMode === 'create' && (
        <div className={styles.formView}>
          <div className={styles.formHeader}>
            <h2>{t('marketingPage.campaigns.createTitle')}</h2>
            <button
              className={styles.closeBtn}
              onClick={() => setViewMode('list')}
            >
              ✕
            </button>
          </div>
          <CampaignForm
            onSubmit={handleCreateCampaign}
            onCancel={() => setViewMode('list')}
            isLoading={isFormLoading}
          />
        </div>
      )}

      {/* View: Edit Campaign */}
      {viewMode === 'edit' && selectedCampaign && (
        <div className={styles.formView}>
          <div className={styles.formHeader}>
            <h2>{t('marketingPage.campaigns.editTitle', { name: selectedCampaign.name })}</h2>
            <button
              className={styles.closeBtn}
              onClick={() => setViewMode('list')}
            >
              ✕
            </button>
          </div>
          <CampaignForm
            campaign={selectedCampaign}
            onSubmit={handleUpdateCampaign}
            onCancel={() => setViewMode('list')}
            isLoading={isFormLoading}
          />
        </div>
      )}

      {/* View: Campaign Details */}
      {viewMode === 'details' && selectedCampaign && (
        <div className={styles.detailsView}>
          <div className={styles.detailsHeader}>
            <div className={styles.detailsTitle}>
              <h2>{selectedCampaign.name}</h2>
              <span className={`${styles.status} ${styles[selectedCampaign.status.toLowerCase()]}`}>
                {t(`marketingPage.campaigns.statusLabels.${selectedCampaign.status}`, {
                  defaultValue: selectedCampaign.status,
                })}
              </span>
            </div>
            <div className={styles.detailsActions}>
              <button
                className={styles.actionBtn}
                onClick={() => handleEditCampaign(selectedCampaign)}
              >
                {t('edit')}
              </button>
              <button
                className={styles.actionBtn}
                onClick={() => setViewMode('analytics')}
              >
                {t('analytics')}
              </button>
              <button
                className={styles.closeBtn}
                onClick={() => {
                  setSelectedCampaign(null);
                  setViewMode('list');
                }}
              >
                ✕
              </button>
            </div>
          </div>

          <div className={styles.detailsContent}>
            {selectedCampaign.description && (
              <div className={styles.section}>
                <h3>{t('marketingPage.common.description')}</h3>
                <p>{selectedCampaign.description}</p>
              </div>
            )}

            <div className={styles.twoColumn}>
              <div className={styles.section}>
                <h3>{t('marketingPage.campaigns.campaignDetails')}</h3>
                <dl className={styles.details}>
                  <dt>{t('status')}</dt>
                  <dd>
                    {t(`marketingPage.campaigns.statusLabels.${selectedCampaign.status}`, {
                      defaultValue: selectedCampaign.status,
                    })}
                  </dd>
                  <dt>{t('marketingPage.campaigns.channels')}</dt>
                  <dd>
                    {selectedCampaign.channels
                      .map((channel) =>
                        t(`marketingPage.campaigns.channelLabels.${channel}`, {
                          defaultValue: channel,
                        })
                      )
                      .join(', ')}
                  </dd>
                  <dt>{t('marketingPage.campaigns.audienceSize')}</dt>
                  <dd>
                    {t('marketingPage.campaigns.recipients', {
                      count: selectedCampaign.audienceSize,
                    })}
                  </dd>
                  <dt>{t('marketingPage.common.startDate')}</dt>
                  <dd>{new Date(selectedCampaign.startDate).toLocaleString()}</dd>
                  <dt>{t('marketingPage.common.endDate')}</dt>
                  <dd>{new Date(selectedCampaign.endDate).toLocaleString()}</dd>
                </dl>
              </div>

              <div className={styles.section}>
                <h3>{t('marketingPage.campaigns.performanceMetrics')}</h3>
                <dl className={styles.details}>
                  <dt>{t('sent')}</dt>
                  <dd>{selectedCampaign.metrics.sent.toLocaleString()}</dd>
                  <dt>{t('marketingPage.common.delivered')}</dt>
                  <dd>{selectedCampaign.metrics.delivered.toLocaleString()}</dd>
                  <dt>{t('conversionRate')}</dt>
                  <dd>{selectedCampaign.metrics.conversionRate.toFixed(2)}%</dd>
                  <dt>{t('marketingPage.common.revenue')}</dt>
                  <dd>${selectedCampaign.metrics.revenue.toFixed(2)}</dd>
                  <dt>ROI</dt>
                  <dd className={styles.positive}>
                    {selectedCampaign.roiTracking.roi.toFixed(1)}%
                  </dd>
                </dl>
              </div>
            </div>

            {selectedCampaign.notes && (
              <div className={styles.section}>
                <h3>{t('notes')}</h3>
                <p>{selectedCampaign.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* View: Analytics */}
      {viewMode === 'analytics' && selectedCampaign && (
        <div className={styles.analyticsView}>
          <div className={styles.analyticsHeader}>
            <button
              className={styles.backBtn}
              onClick={() => setViewMode('details')}
            >
              {t('marketingPage.campaigns.back')}
            </button>
            <h2>{t('marketingPage.campaigns.analyticsTitle', { name: selectedCampaign.name })}</h2>
          </div>
          <CampaignAnalyticsDashboard
            campaign={selectedCampaign}
            isLoading={campaignLoading}
          />
        </div>
      )}
    </div>
  );
};
