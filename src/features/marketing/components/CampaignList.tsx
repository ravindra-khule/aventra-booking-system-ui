/**
 * Campaign List Component
 * Displays all campaigns with filtering and management options
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MoreVertical,
  Edit2,
  Trash2,
  Play,
  Pause,
  Copy,
  TrendingUp,
  Clock,
  Users,
  DollarSign,
} from 'lucide-react';
import { Campaign, CampaignStatus } from '../types/campaign.types';
import { useCampaignContext } from '../context/CampaignContext';
import { useAuth } from '../../../../context/AuthContext';
import styles from './CampaignList.module.css';

interface CampaignListProps {
  campaigns: Campaign[];
  onEdit: (campaign: Campaign) => void;
  onDelete: (id: string) => void;
  onSelect: (campaign: Campaign) => void;
  isLoading?: boolean;
}

export const CampaignList: React.FC<CampaignListProps> = ({
  campaigns,
  onEdit,
  onDelete,
  onSelect,
  isLoading = false,
}) => {
  const { t } = useTranslation('admin');
  const { updateCampaignStatus, sendCampaignNow, duplicateCampaign } = useCampaignContext();
  const { isSuperAdmin } = useAuth();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleStatusToggle = async (campaign: Campaign) => {
    setActionLoading(campaign.id);
    try {
      const newStatus =
        campaign.status === CampaignStatus.PAUSED ? CampaignStatus.ACTIVE : CampaignStatus.PAUSED;
      await updateCampaignStatus(campaign.id, newStatus);
    } catch (error) {
      console.error('Error updating campaign status:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleSendNow = async (campaignId: string) => {
    setActionLoading(campaignId);
    try {
      await sendCampaignNow(campaignId);
    } catch (error) {
      console.error('Error sending campaign:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDuplicate = async (campaignId: string) => {
    setActionLoading(campaignId);
    try {
      await duplicateCampaign(campaignId);
    } catch (error) {
      console.error('Error duplicating campaign:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadgeClass = (status: CampaignStatus): string => {
    switch (status) {
      case CampaignStatus.DRAFT:
        return styles.statusDraft;
      case CampaignStatus.SCHEDULED:
        return styles.statusScheduled;
      case CampaignStatus.ACTIVE:
        return styles.statusActive;
      case CampaignStatus.COMPLETED:
        return styles.statusCompleted;
      case CampaignStatus.PAUSED:
        return styles.statusPaused;
      case CampaignStatus.CANCELLED:
        return styles.statusCancelled;
      default:
        return '';
    }
  };

  if (isLoading) {
    return <div className={styles.loading}>{t('marketingPage.campaigns.loading')}</div>;
  }

  if (campaigns.length === 0) {
    return (
      <div className={styles.empty}>
        <TrendingUp className={styles.emptyIcon} />
        <h3>{t('marketingPage.campaigns.emptyTitle')}</h3>
        <p>{t('marketingPage.campaigns.emptyText')}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {campaigns.map(campaign => (
        <div
          key={campaign.id}
          className={`${styles.campaignCard} ${
            expandedId === campaign.id ? styles.expanded : ''
          }`}
        >
          <div className={styles.cardHeader} onClick={() => onSelect(campaign)}>
            <div className={styles.cardTitle}>
              <h3>{campaign.name}</h3>
              <span className={`${styles.statusBadge} ${getStatusBadgeClass(campaign.status)}`}>
                {t(`marketingPage.campaigns.statusLabels.${campaign.status}`, {
                  defaultValue: campaign.status,
                })}
              </span>
            </div>
            <p className={styles.description}>{campaign.description}</p>

            <div className={styles.cardStats}>
              <div className={styles.stat}>
                <Users className={styles.statIcon} />
                <span>
                  {t('marketingPage.campaigns.recipients', {
                    count: campaign.audienceSize,
                  })}
                </span>
              </div>
              <div className={styles.stat}>
                <DollarSign className={styles.statIcon} />
                <span>
                  {t('marketingPage.campaigns.revenueStat', {
                    amount: campaign.metrics.revenue.toFixed(2),
                  })}
                </span>
              </div>
              <div className={styles.stat}>
                <TrendingUp className={styles.statIcon} />
                <span>
                  {t('marketingPage.campaigns.conversionStat', {
                    rate: campaign.metrics.conversionRate.toFixed(1),
                  })}
                </span>
              </div>
              <div className={styles.stat}>
                <Clock className={styles.statIcon} />
                <span>{new Date(campaign.startDate).toLocaleDateString()}</span>
              </div>
            </div>

            <div className={styles.channelsContainer}>
              {campaign.channels.map(channel => (
                <span key={channel} className={styles.channelBadge}>
                  {t(`marketingPage.campaigns.channelLabels.${channel}`, {
                    defaultValue: channel,
                  })}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.cardActions}>
            <button
              className={styles.expandButton}
              onClick={() => setExpandedId(expandedId === campaign.id ? null : campaign.id)}
            >
              <MoreVertical className={styles.icon} />
            </button>
          </div>

          {expandedId === campaign.id && (
            <div className={styles.expandedContent}>
              <div className={styles.actionButtons}>
                {campaign.status === CampaignStatus.DRAFT && (
                  <button
                    className={`${styles.actionBtn} ${styles.primaryBtn}`}
                    onClick={() => handleSendNow(campaign.id)}
                    disabled={actionLoading === campaign.id}
                  >
                    <Play className={styles.icon} />
                    {actionLoading === campaign.id
                      ? t('marketingPage.campaigns.sending')
                      : t('marketingPage.campaigns.sendNow')}
                  </button>
                )}
                {(campaign.status === CampaignStatus.ACTIVE ||
                  campaign.status === CampaignStatus.PAUSED) && (
                  <button
                    className={`${styles.actionBtn} ${styles.secondaryBtn}`}
                    onClick={() => handleStatusToggle(campaign)}
                    disabled={actionLoading === campaign.id}
                  >
                    <Pause className={styles.icon} />
                    {actionLoading === campaign.id
                      ? t('marketingPage.campaigns.updating')
                      : campaign.status === CampaignStatus.ACTIVE
                        ? t('marketingPage.campaigns.pause')
                        : t('marketingPage.campaigns.resume')}
                  </button>
                )}
                <button
                  className={`${styles.actionBtn} ${styles.secondaryBtn}`}
                  onClick={() => onEdit(campaign)}
                >
                  <Edit2 className={styles.icon} />
                  {t('edit')}
                </button>
                <button
                  className={`${styles.actionBtn} ${styles.secondaryBtn}`}
                  onClick={() => handleDuplicate(campaign.id)}
                  disabled={actionLoading === campaign.id}
                >
                  <Copy className={styles.icon} />
                  {actionLoading === campaign.id
                    ? t('marketingPage.campaigns.duplicating')
                    : t('marketingPage.campaigns.duplicate')}
                </button>
                <button
                  className={`${styles.actionBtn} ${styles.dangerBtn}`}
                  disabled={!isSuperAdmin}
                  title={isSuperAdmin ? undefined : t('onlySuperAdminCanDelete')}
                  onClick={() => {
                    if (window.confirm(t('marketingPage.campaigns.deleteConfirm'))) {
                      onDelete(campaign.id);
                    }
                  }}
                >
                  <Trash2 className={styles.icon} />
                  {t('delete')}
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
