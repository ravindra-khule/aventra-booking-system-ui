import React from 'react';
import { DollarSign, TrendingUp, ShoppingBag, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RevenueReport } from '../types/report.types';
import { MetricCard } from './ReportFilters';

interface RevenueReportViewProps {
  report: RevenueReport;
}

export const RevenueReportView: React.FC<RevenueReportViewProps> = ({ report }) => {
  const { t } = useTranslation('admin');
  const { summary, byTour, bySource, byPeriod } = report;

  return (
    <div className="space-y-6">
      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title={t('totalRevenue')}
          value={summary.totalRevenue}
          change={summary.revenueGrowth}
          icon={<DollarSign className="h-5 w-5" />}
          format="currency"
          currency={summary.currency}
        />
        <MetricCard
          title={t('totalBookings')}
          value={summary.totalBookings}
          icon={<ShoppingBag className="h-5 w-5" />}
          format="number"
        />
        <MetricCard
          title={t('financePage.reports.revenue.avgBookingValue')}
          value={summary.averageBookingValue}
          icon={<TrendingUp className="h-5 w-5" />}
          format="currency"
          currency={summary.currency}
        />
        <MetricCard
          title={t('revenueGrowth')}
          value={summary.revenueGrowth}
          icon={<TrendingUp className="h-5 w-5" />}
          format="percentage"
        />
      </div>

      {/* Revenue by Tour */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          {t('financePage.reports.revenue.revenueByTour')}
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('financePage.reports.revenue.tourName')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('financePage.reports.revenue.revenue')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('percentage')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('bookings')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('financePage.reports.revenue.avgPerBooking')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {byTour.map((tour) => (
                <tr key={tour.tourId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {tour.tourName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {new Intl.NumberFormat('sv-SE', {
                      style: 'currency',
                      currency: summary.currency,
                      minimumFractionDigits: 0
                    }).format(tour.revenue)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${tour.percentage}%` }}
                        />
                      </div>
                      <span className="text-gray-600">{tour.percentage.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-600">
                    {tour.bookingsCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-600">
                    {new Intl.NumberFormat('sv-SE', {
                      style: 'currency',
                      currency: summary.currency,
                      minimumFractionDigits: 0
                    }).format(tour.revenue / tour.bookingsCount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Revenue by Source */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">{t('financePage.reports.revenue.revenueBySource')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {bySource.map((source, idx) => (
            <div key={idx} className="p-4 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-2">{source.source}</div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: summary.currency,
                  minimumFractionDigits: 0
                }).format(source.revenue)}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{t('financePage.reports.revenue.percentOfTotal', { percent: source.percentage })}</span>
                <span className="text-gray-600">{t('financePage.reports.revenue.bookingsCount', { count: source.bookingsCount })}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Revenue by Period */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">{t('financePage.reports.revenue.revenueByPeriod')}</h3>
        <div className="space-y-3">
          {byPeriod.map((period, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">{period.period}</div>
                <div className="text-sm text-gray-600">{t('financePage.reports.revenue.bookingsCount', { count: period.bookingsCount })}</div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900">
                  {new Intl.NumberFormat('sv-SE', {
                    style: 'currency',
                    currency: summary.currency,
                    minimumFractionDigits: 0
                  }).format(period.revenue)}
                </div>
                <div className="text-sm text-gray-600">
                  {t('financePage.reports.revenue.perBooking', {
                    amount: new Intl.NumberFormat('sv-SE', {
                      style: 'currency',
                      currency: summary.currency,
                      minimumFractionDigits: 0
                    }).format(period.revenue / period.bookingsCount)
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
