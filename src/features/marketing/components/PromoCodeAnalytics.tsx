/**
 * Promo Code Analytics and ROI Tracking
 * Analyzes usage, effectiveness, and ROI of promotional codes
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
import { PromoAnalyticsSummary, PromoCodeAnalytics } from '../types/analytics.types';
import { Percent, TrendingUp, Gift } from 'lucide-react';
import styles from './PromoCodeAnalytics.module.css';

interface PromoCodeAnalyticsProps {
  data: PromoAnalyticsSummary;
  isLoading?: boolean;
}

export const PromoCodeAnalyticsComponent: React.FC<PromoCodeAnalyticsProps> = ({
  data,
  isLoading = false,
}) => {
  const { t } = useTranslation('admin');
  const [sortBy, setSortBy] = useState<'usage' | 'roi' | 'revenue'>('usage');

  if (isLoading) {
    return <div className={styles.loadingState}>{t('marketingPage.analytics.promo.loading')}</div>;
  }

  const sortedCodes = [...data.codes].sort((a, b) => {
    switch (sortBy) {
      case 'usage':
        return b.timesUsed - a.timesUsed;
      case 'roi':
        return b.roi - a.roi;
      case 'revenue':
        return b.revenue - a.revenue;
      default:
        return 0;
    }
  });

  const statusColors = {
    active: '#10b981',
    expired: '#6b7280',
    disabled: '#ef4444',
  };

  const statusData = [
    {
      name: t('active'),
      value: data.activeCodesCount,
      color: '#10b981',
    },
    {
      name: t('inactive'),
      value: data.totalCodesCreated - data.activeCodesCount,
      color: 'var(--color-border)',
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>{t('marketingPage.analytics.promo.title')}</h3>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} style={{ backgroundColor: 'var(--tint-blue-100)' }}>
            <Gift size={24} color="#2563eb" />
          </div>
          <div className={styles.cardContent}>
            <div className={styles.cardLabel}>{t('totalCodes')}</div>
            <div className={styles.cardValue}>{data.totalCodesCreated}</div>
            <div className={styles.cardSubtext}>
              {t('marketingPage.analytics.promo.activeSubtext', { count: data.activeCodesCount })}
            </div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} style={{ backgroundColor: 'var(--tint-red-100)' }}>
            <Percent size={24} color="#ef4444" />
          </div>
          <div className={styles.cardContent}>
            <div className={styles.cardLabel}>{t('marketingPage.analytics.promo.totalDiscountGiven')}</div>
            <div className={styles.cardValue}>€{data.totalDiscountGiven.toLocaleString()}</div>
            <div className={styles.cardSubtext}>
              {t('marketingPage.analytics.promo.avgRoi', { roi: data.averageRoi.toFixed(1) })}
            </div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardIcon} style={{ backgroundColor: 'var(--tint-green-100)' }}>
            <TrendingUp size={24} color="#10b981" />
          </div>
          <div className={styles.cardContent}>
            <div className={styles.cardLabel}>{t('marketingPage.analytics.promo.revenueFromPromos')}</div>
            <div className={styles.cardValue}>€{data.totalRevenueFromPromos.toLocaleString()}</div>
            <div className={styles.cardSubtext}>
              ROI: €
              {(
                (data.totalRevenueFromPromos - data.totalDiscountGiven) /
                data.totalDiscountGiven
              ).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <div className={styles.chartContainer}>
          <h4>{t('marketingPage.analytics.promo.statusDistribution')}</h4>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
              >
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => (value as number).toLocaleString()} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chartContainer}>
          <h4>{t('marketingPage.analytics.promo.topByUsage')}</h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={sortedCodes.slice(0, 6)}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="code" stroke="var(--color-text-muted)" angle={-45} textAnchor="end" height={80} />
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
              <Bar dataKey="timesUsed" name={t('marketingPage.analytics.promo.series.timesUsed')} fill="#2563eb" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.trendChart}>
        <h4>{t('marketingPage.analytics.promo.usageTrend')}</h4>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="date" stroke="var(--color-text-muted)" />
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
                  return value.toLocaleString();
                }
                return value;
              }}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="codesUsed"
              name={t('marketingPage.analytics.promo.series.codesUsed')}
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="discountAmount"
              name={t('marketingPage.analytics.promo.series.discountAmount')}
              stroke="#ef4444"
              strokeWidth={2}
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="revenue"
              name={t('marketingPage.common.revenue')}
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className={styles.codeTable}>
        <div className={styles.tableHeader}>
          <h4>{t('marketingPage.analytics.promo.allCodes')}</h4>
          <div className={styles.sortControls}>
            <button
              className={`${styles.sortBtn} ${sortBy === 'usage' ? styles.active : ''}`}
              onClick={() => setSortBy('usage')}
            >
              {t('usage')}
            </button>
            <button
              className={`${styles.sortBtn} ${sortBy === 'revenue' ? styles.active : ''}`}
              onClick={() => setSortBy('revenue')}
            >
              {t('marketingPage.common.revenue')}
            </button>
            <button
              className={`${styles.sortBtn} ${sortBy === 'roi' ? styles.active : ''}`}
              onClick={() => setSortBy('roi')}
            >
              ROI
            </button>
          </div>
        </div>

        <table className={styles.table}>
          <thead>
            <tr>
              <th>{t('code')}</th>
              <th>{t('status')}</th>
              <th>{t('marketingPage.analytics.promo.used')}</th>
              <th>{t('marketingPage.analytics.promo.discount')}</th>
              <th>{t('marketingPage.common.revenue')}</th>
              <th>ROI</th>
              <th>{t('marketingPage.analytics.promo.expiry')}</th>
            </tr>
          </thead>
          <tbody>
            {sortedCodes.map((code) => (
              <tr key={code.code}>
                <td className={styles.codeCell}>{code.code}</td>
                <td>
                  <span
                    className={styles.statusBadge}
                    style={{ backgroundColor: `${statusColors[code.status]}20` }}
                  >
                    <span
                      className={styles.statusDot}
                      style={{ backgroundColor: statusColors[code.status] }}
                    />
                    {t(`marketingPage.analytics.promo.statusLabels.${code.status}`, {
                      defaultValue: code.status,
                    })}
                  </span>
                </td>
                <td>{code.timesUsed.toLocaleString()}</td>
                <td>€{code.totalDiscount.toLocaleString()}</td>
                <td className={styles.revenue}>€{code.revenue.toLocaleString()}</td>
                <td className={code.roi > 0 ? styles.positiveRoi : styles.negativeRoi}>
                  {code.roi > 0 ? '+' : ''}
                  {code.roi.toFixed(1)}%
                </td>
                <td className={styles.expiry}>{code.expiryDate || t('marketingPage.analytics.promo.na')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
