/**
 * Customer Acquisition Cost (CAC) Analytics
 * Tracks acquisition efficiency across different channels and calculates ROI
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
  ComposedChart,
} from 'recharts';
import { CACAnalytics } from '../types/analytics.types';
import { DollarSign, TrendingUp } from 'lucide-react';
import styles from './CACAnalytics.module.css';

interface CACAnalyticsProps {
  data: CACAnalytics;
  isLoading?: boolean;
}

export const CACTrackingAnalytics: React.FC<CACAnalyticsProps> = ({
  data,
  isLoading = false,
}) => {
  const { t } = useTranslation('admin');
  const [viewMode, setViewMode] = useState<'channels' | 'trend'>('channels');

  if (isLoading) {
    return <div className={styles.loadingState}>{t('marketingPage.analytics.cac.loading')}</div>;
  }

  const sortedChannels = [...data.channels].sort((a, b) => a.cac - b.cac);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>{t('marketingPage.analytics.cac.title')}</h3>
        <div className={styles.controls}>
          <button
            className={`${styles.viewToggle} ${viewMode === 'channels' ? styles.active : ''}`}
            onClick={() => setViewMode('channels')}
          >
            {t('marketingPage.analytics.cac.byChannel')}
          </button>
          <button
            className={`${styles.viewToggle} ${viewMode === 'trend' ? styles.active : ''}`}
            onClick={() => setViewMode('trend')}
          >
            {t('marketingPage.common.trend')}
          </button>
        </div>
      </div>

      <div className={styles.summaryCards}>
        <div className={styles.summaryCard}>
          <div className={styles.cardLabel}>{t('marketingPage.analytics.cac.totalSpend')}</div>
          <div className={styles.cardValue}>€{data.totalSpend.toLocaleString()}</div>
        </div>
        <div className={styles.summaryCard}>
          <div className={styles.cardLabel}>{t('marketingPage.analytics.cac.totalAcquisitions')}</div>
          <div className={styles.cardValue}>{data.totalAcquisitions.toLocaleString()}</div>
        </div>
        <div className={styles.summaryCard}>
          <div className={styles.cardLabel}>{t('marketingPage.analytics.cac.averageCac')}</div>
          <div className={styles.cardValue}>€{data.averageCAC.toFixed(2)}</div>
        </div>
      </div>

      {viewMode === 'channels' ? (
        <>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={sortedChannels}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="channel" stroke="var(--color-text-muted)" />
              <YAxis yAxisId="left" stroke="var(--color-text-muted)" />
              <YAxis yAxisId="right" orientation="right" stroke="var(--color-text-muted)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(value) => {
                  if (typeof value === 'number') {
                    return value.toFixed(2);
                  }
                  return value;
                }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="cac" name="CAC" fill="#ef4444" radius={[8, 8, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="roi" name="ROI" stroke="#10b981" strokeWidth={2} />
            </ComposedChart>
          </ResponsiveContainer>

          <div className={styles.channelTable}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t('marketingPage.analytics.cac.channel')}</th>
                  <th>{t('marketingPage.analytics.cac.spend')}</th>
                  <th>{t('marketingPage.analytics.cac.acquisitions')}</th>
                  <th>CAC</th>
                  <th>ROI</th>
                </tr>
              </thead>
              <tbody>
                {sortedChannels.map((channel) => (
                  <tr key={channel.channel}>
                    <td className={styles.channelName}>{channel.channel}</td>
                    <td>€{channel.totalSpend.toLocaleString()}</td>
                    <td>{channel.acquisitions.toLocaleString()}</td>
                    <td className={styles.cacValue}>€{channel.cac.toFixed(2)}</td>
                    <td className={channel.roi > 0 ? styles.positiveRoi : styles.negativeRoi}>
                      {channel.roi > 0 ? '+' : ''}
                      {channel.roi.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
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
              formatter={(value) => {
                if (typeof value === 'number') {
                  return value.toFixed(2);
                }
                return value;
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="spend"
              name={t('marketingPage.analytics.cac.spend')}
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="acquisitions"
              name={t('marketingPage.analytics.cac.acquisitions')}
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      <div className={styles.insights}>
        <h4>{t('marketingPage.analytics.cac.insights')}</h4>
        <ul className={styles.insightsList}>
          <li>
            {t('marketingPage.analytics.cac.mostEfficient')}{' '}
            <strong>
              {sortedChannels[0]?.channel} (€{sortedChannels[0]?.cac.toFixed(2)})
            </strong>
          </li>
          <li>
            {t('marketingPage.analytics.cac.highestRoi')} <strong>{sortedChannels.find(c => c.roi === Math.max(...sortedChannels.map(ch => ch.roi)))?.channel}</strong>
          </li>
          <li>
            {t('marketingPage.analytics.cac.averageAcross')} <strong>€{data.averageCAC.toFixed(2)}</strong>
          </li>
        </ul>
      </div>
    </div>
  );
};
