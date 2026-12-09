/**
 * Campaign Analytics Dashboard
 * Real-time performance tracking and ROI analytics
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  DollarSign,
  Users,
  Target,
  Eye,
  MousePointerClick,
  CheckCircle,
  TrendingDown,
} from 'lucide-react';
import { CampaignAnalytics, Campaign } from '../types/campaign.types';
import { CampaignAnalyticsService } from '../services/campaign.service';
import styles from './CampaignAnalytics.module.css';

interface CampaignAnalyticsDashboardProps {
  campaign: Campaign;
  isLoading?: boolean;
}

export const CampaignAnalyticsDashboard: React.FC<CampaignAnalyticsDashboardProps> = ({
  campaign,
  isLoading = false,
}) => {
  const { t } = useTranslation('admin');
  const [analytics, setAnalytics] = useState<CampaignAnalytics | null>(null);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, [campaign.id, dateRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      let startDate = campaign.startDate;
      const endDate = campaign.endDate;

      if (dateRange === '7d') {
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      } else if (dateRange === '30d') {
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      } else if (dateRange === '90d') {
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      }

      const data = await CampaignAnalyticsService.getCampaignAnalytics({
        campaignId: campaign.id,
        startDate,
        endDate,
        groupBy: 'DAILY',
      });

      setAnalytics(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : t('marketingPage.campaigns.analytics.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>{t('marketingPage.campaigns.analytics.loading')}</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  if (!analytics) {
    return <div className={styles.empty}>{t('marketingPage.campaigns.analytics.empty')}</div>;
  }

  const { metrics, roiMetrics, hourlyData, channelPerformance } = analytics;

  const metricCards = [
    {
      icon: Users,
      label: t('marketingPage.common.delivered'),
      value: metrics.delivered.toLocaleString(),
      subValue: t('marketingPage.campaigns.analytics.deliveryRateSub', {
        rate: metrics.deliveryRate.toFixed(1),
      }),
      color: '#3b82f6',
    },
    {
      icon: Eye,
      label: t('marketingPage.common.opened'),
      value: metrics.opened?.toLocaleString() || '—',
      subValue: metrics.openRate
        ? t('marketingPage.campaigns.analytics.openRateSub', {
            rate: metrics.openRate.toFixed(1),
          })
        : '—',
      color: '#8b5cf6',
    },
    {
      icon: MousePointerClick,
      label: t('marketingPage.common.clicked'),
      value: metrics.clicked?.toLocaleString() || '—',
      subValue: metrics.clickRate
        ? t('marketingPage.campaigns.analytics.clickRateSub', {
            rate: metrics.clickRate.toFixed(1),
          })
        : '—',
      color: '#ec4899',
    },
    {
      icon: CheckCircle,
      label: t('marketingPage.common.converted'),
      value: metrics.converted.toLocaleString(),
      subValue: t('marketingPage.campaigns.analytics.conversionRateSub', {
        rate: metrics.conversionRate.toFixed(1),
      }),
      color: '#10b981',
    },
    {
      icon: DollarSign,
      label: t('marketingPage.common.revenue'),
      value: `$${metrics.revenue.toFixed(2)}`,
      subValue: metrics.avgOrderValue
        ? t('marketingPage.campaigns.analytics.aovSub', {
            amount: metrics.avgOrderValue.toFixed(2),
          })
        : '',
      color: '#f59e0b',
    },
    {
      icon: TrendingUp,
      label: 'ROI',
      value: `${roiMetrics.roi.toFixed(1)}%`,
      subValue: t('marketingPage.campaigns.analytics.profitSub', {
        amount: roiMetrics.profit.toFixed(2),
      }),
      color: '#06b6d4',
    },
  ];

  const channelData = Object.entries(channelPerformance).map(([channel, perf]) => ({
    channel,
    sent: perf.sent,
    delivered: perf.delivered,
    converted: perf.converted,
    revenue: perf.revenue,
  }));

  const pieData = Object.entries(channelPerformance).map(([channel, perf]) => ({
    name: channel,
    value: perf.sent,
  }));

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#06b6d4'];

  return (
    <div className={styles.container}>
      {/* Date Range Selector */}
      <div className={styles.controls}>
        <div className={styles.dateSelector}>
          {(['7d', '30d', '90d', 'all'] as const).map(range => (
            <button
              key={range}
              className={`${styles.dateBtn} ${dateRange === range ? styles.active : ''}`}
              onClick={() => setDateRange(range)}
            >
              {t(`marketingPage.analytics.dateRanges.${range}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Cards */}
      <div className={styles.metricsGrid}>
        {metricCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className={styles.metricCard}>
              <div className={styles.metricIcon} style={{ color: card.color }}>
                <Icon />
              </div>
              <div className={styles.metricContent}>
                <p className={styles.metricLabel}>{card.label}</p>
                <h3 className={styles.metricValue}>{card.value}</h3>
                {card.subValue && <p className={styles.metricSubValue}>{card.subValue}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1: Trends and Distribution */}
      <div className={styles.chartsRow}>
        <div className={styles.chart}>
          <h3>{t('marketingPage.campaigns.analytics.performanceTrend')}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="timestamp"
                stroke="var(--color-text-muted)"
                tickFormatter={date => new Date(date).toLocaleDateString()}
              />
              <YAxis stroke="var(--color-text-muted)" />
              <Tooltip
                contentStyle={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
                formatter={(value: number) => value.toLocaleString()}
              />
              <Legend />
              <Line type="monotone" dataKey="sent" name={t('sent')} stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="opened" name={t('marketingPage.common.opened')} stroke="#8b5cf6" strokeWidth={2} />
              <Line type="monotone" dataKey="clicked" name={t('marketingPage.common.clicked')} stroke="#ec4899" strokeWidth={2} />
              <Line type="monotone" dataKey="converted" name={t('marketingPage.common.converted')} stroke="#10b981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chart}>
          <h3>{t('marketingPage.campaigns.analytics.channelDistribution')}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value.toLocaleString()}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => value.toLocaleString()} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2: Channel Performance */}
      <div className={styles.chartFull}>
        <h3>{t('marketingPage.campaigns.analytics.channelPerformance')}</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={channelData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="channel" stroke="var(--color-text-muted)" />
            <YAxis stroke="var(--color-text-muted)" />
            <Tooltip
              contentStyle={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
              formatter={(value: number) => value.toLocaleString()}
            />
            <Legend />
            <Bar dataKey="sent" fill="#3b82f6" name={t('sent')} />
            <Bar dataKey="delivered" fill="#8b5cf6" name={t('marketingPage.common.delivered')} />
            <Bar dataKey="clicked" fill="#ec4899" name={t('marketingPage.common.clicked')} />
            <Bar dataKey="converted" fill="#10b981" name={t('marketingPage.common.converted')} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ROI Summary */}
      <div className={styles.roiSummary}>
        <h3>{t('marketingPage.campaigns.analytics.roiSummary')}</h3>
        <div className={styles.roiGrid}>
          <div className={styles.roiItem}>
            <span>{t('marketingPage.campaigns.analytics.campaignCost')}</span>
            <p>${roiMetrics.campaignCost.toFixed(2)}</p>
          </div>
          <div className={styles.roiItem}>
            <span>{t('marketingPage.campaigns.analytics.revenueGenerated')}</span>
            <p>${roiMetrics.revenue.toFixed(2)}</p>
          </div>
          <div className={styles.roiItem}>
            <span>{t('grossProfit')}</span>
            <p className={styles.positive}>${roiMetrics.profit.toFixed(2)}</p>
          </div>
          <div className={styles.roiItem}>
            <span>ROI</span>
            <p className={roiMetrics.roi >= 0 ? styles.positive : styles.negative}>
              {roiMetrics.roi.toFixed(1)}%
            </p>
          </div>
          <div className={styles.roiItem}>
            <span>ROAS</span>
            <p>{roiMetrics.roas.toFixed(2)}x</p>
          </div>
          <div className={styles.roiItem}>
            <span>{t('marketingPage.campaigns.analytics.costPerConversion')}</span>
            <p>${roiMetrics.costPerConversion.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
