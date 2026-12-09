/**
 * Email Engagement Metrics
 * Displays open rates, click-through rates, and email performance data
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { EmailEngagementAnalytics, EmailMetrics } from '../types/analytics.types';
import { Mail, Send, Eye, MousePointerClick } from 'lucide-react';
import styles from './EmailEngagementMetrics.module.css';

interface EmailEngagementProps {
  data: EmailEngagementAnalytics;
  isLoading?: boolean;
}

export const EmailEngagementMetrics: React.FC<EmailEngagementProps> = ({
  data,
  isLoading = false,
}) => {
  const { t } = useTranslation('admin');
  const [sortBy, setSortBy] = useState<'openRate' | 'ctr' | 'sent'>('openRate');

  if (isLoading) {
    return <div className={styles.loadingState}>{t('marketingPage.analytics.email.loading')}</div>;
  }

  const sortedCampaigns = [...data.campaigns].sort((a, b) => {
    switch (sortBy) {
      case 'openRate':
        return b.openRate - a.openRate;
      case 'ctr':
        return b.clickThroughRate - a.clickThroughRate;
      case 'sent':
        return b.sentCount - a.sentCount;
      default:
        return 0;
    }
  });

  const bounceData = [
    {
      name: t('marketingPage.analytics.email.delivered'),
      value: data.totalSent - data.campaigns.reduce((sum, c) => sum + c.bounceCount, 0),
      color: '#10b981',
    },
    {
      name: t('marketingPage.analytics.email.bounced'),
      value: data.campaigns.reduce((sum, c) => sum + c.bounceCount, 0),
      color: '#ef4444',
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>{t('marketingPage.analytics.email.title')}</h3>
      </div>

      <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <div className={styles.metricIcon} style={{ backgroundColor: 'var(--tint-blue-100)' }}>
            <Send size={24} color="#2563eb" />
          </div>
          <div className={styles.metricContent}>
            <div className={styles.metricLabel}>{t('marketingPage.analytics.email.totalSent')}</div>
            <div className={styles.metricValue}>{data.totalSent.toLocaleString()}</div>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricIcon} style={{ backgroundColor: 'var(--tint-green-100)' }}>
            <Eye size={24} color="#10b981" />
          </div>
          <div className={styles.metricContent}>
            <div className={styles.metricLabel}>{t('marketingPage.analytics.email.totalOpens')}</div>
            <div className={styles.metricValue}>{data.totalOpens.toLocaleString()}</div>
            <div className={styles.metricSubValue}>
              {t('marketingPage.analytics.email.avgOpenRate', {
                rate: data.averageOpenRate.toFixed(2),
              })}
            </div>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricIcon} style={{ backgroundColor: 'var(--tint-amber-100)' }}>
            <MousePointerClick size={24} color="#f59e0b" />
          </div>
          <div className={styles.metricContent}>
            <div className={styles.metricLabel}>{t('marketingPage.analytics.email.totalClicks')}</div>
            <div className={styles.metricValue}>{data.totalClicks.toLocaleString()}</div>
            <div className={styles.metricSubValue}>
              {t('marketingPage.analytics.email.avgCtr', {
                rate: data.averageClickThroughRate.toFixed(2),
              })}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <div className={styles.chartContainer}>
          <h4>{t('marketingPage.analytics.email.campaignPerformance')}</h4>
          <div className={styles.sortControls}>
            <button
              className={`${styles.sortBtn} ${sortBy === 'openRate' ? styles.active : ''}`}
              onClick={() => setSortBy('openRate')}
            >
              {t('marketingPage.analytics.email.byOpenRate')}
            </button>
            <button
              className={`${styles.sortBtn} ${sortBy === 'ctr' ? styles.active : ''}`}
              onClick={() => setSortBy('ctr')}
            >
              {t('marketingPage.analytics.email.byCtr')}
            </button>
            <button
              className={`${styles.sortBtn} ${sortBy === 'sent' ? styles.active : ''}`}
              onClick={() => setSortBy('sent')}
            >
              {t('marketingPage.analytics.email.byVolume')}
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sortedCampaigns}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="campaignName"
                stroke="var(--color-text-muted)"
                angle={-45}
                textAnchor="end"
                height={100}
              />
              <YAxis stroke="var(--color-text-muted)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(value) => {
                  if (typeof value === 'number') {
                    return value.toFixed(2) + '%';
                  }
                  return value;
                }}
              />
              <Bar dataKey="openRate" name={t('marketingPage.analytics.email.openRate')} fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chartContainer}>
          <h4>{t('marketingPage.analytics.email.deliveryStatus')}</h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={bounceData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                dataKey="value"
                label={({ name, value, percent }) =>
                  `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
              >
                {bounceData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => (value as number).toLocaleString()}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.trendChart}>
        <h4>{t('marketingPage.analytics.email.trend')}</h4>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="date" stroke="var(--color-text-muted)" />
            <YAxis stroke="var(--color-text-muted)" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: 'none',
                borderRadius: '8px',
                color: '#fff',
              }}
              formatter={(value) => (value as number).toLocaleString()}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="sent"
              name={t('sent')}
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="opens"
              name={t('marketingPage.analytics.email.opens')}
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="clicks"
              name={t('marketingPage.common.clicks')}
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className={styles.campaignTable}>
        <h4>{t('marketingPage.analytics.email.detailedResults')}</h4>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{t('campaign')}</th>
              <th>{t('sent')}</th>
              <th>{t('marketingPage.analytics.email.opens')}</th>
              <th>{t('marketingPage.analytics.email.openRate')}</th>
              <th>{t('marketingPage.common.clicks')}</th>
              <th>CTR</th>
              <th>{t('marketingPage.analytics.email.unsubscribes')}</th>
            </tr>
          </thead>
          <tbody>
            {sortedCampaigns.map((campaign) => (
              <tr key={campaign.campaignId}>
                <td className={styles.campaignName}>{campaign.campaignName}</td>
                <td>{campaign.sentCount.toLocaleString()}</td>
                <td>{campaign.openCount.toLocaleString()}</td>
                <td className={styles.rate}>{campaign.openRate.toFixed(2)}%</td>
                <td>{campaign.clickCount.toLocaleString()}</td>
                <td className={styles.rate}>{campaign.clickThroughRate.toFixed(2)}%</td>
                <td>{campaign.unsubscribeCount.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
