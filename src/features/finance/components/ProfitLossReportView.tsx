import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Briefcase } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ProfitLossStatement } from '../types/report.types';
import { MetricCard } from './ReportFilters';

interface ProfitLossReportViewProps {
  report: ProfitLossStatement;
}

export const ProfitLossReportView: React.FC<ProfitLossReportViewProps> = ({ report }) => {
  const { t } = useTranslation('admin');
  const { revenue, costs, profit, tax, currency } = report;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title={t('totalRevenue')}
          value={revenue.totalRevenue}
          icon={<DollarSign className="h-5 w-5" />}
          format="currency"
          currency={currency}
        />
        <MetricCard
          title={t('grossProfit')}
          value={profit.grossProfit}
          icon={<TrendingUp className="h-5 w-5" />}
          format="currency"
          currency={currency}
        />
        <MetricCard
          title={t('netProfit')}
          value={profit.netProfit}
          icon={<Briefcase className="h-5 w-5" />}
          format="currency"
          currency={currency}
        />
        <MetricCard
          title={t('financePage.reports.profitLoss.netProfitMargin')}
          value={profit.netProfitMargin}
          icon={<TrendingUp className="h-5 w-5" />}
          format="percentage"
        />
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Breakdown */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 text-green-700">{t('financePage.reports.profitLoss.revenue')}</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">{t('financePage.reports.profitLoss.tourRevenue')}</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(revenue.tourRevenue)}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">{t('financePage.reports.profitLoss.addonRevenue')}</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(revenue.addonRevenue)}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">{t('financePage.reports.profitLoss.otherRevenue')}</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(revenue.otherRevenue)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="font-bold text-gray-900">{t('totalRevenue')}</span>
              <span className="font-bold text-lg text-green-700">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(revenue.totalRevenue)}
              </span>
            </div>
          </div>
        </div>

        {/* Costs Breakdown */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 text-red-700">{t('financePage.reports.profitLoss.costs')}</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">{t('financePage.reports.profitLoss.tourCosts')}</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(costs.tourCosts)}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">{t('financePage.reports.profitLoss.staffCosts')}</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(costs.staffCosts)}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">{t('financePage.reports.profitLoss.marketingCosts')}</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(costs.marketingCosts)}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">{t('financePage.reports.profitLoss.operationalCosts')}</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(costs.operationalCosts)}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">{t('financePage.reports.profitLoss.otherCosts')}</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(costs.otherCosts)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="font-bold text-gray-900">{t('financePage.reports.profitLoss.totalCosts')}</span>
              <span className="font-bold text-lg text-red-700">
                {new Intl.NumberFormat('sv-SE', {
                  style: 'currency',
                  currency: currency,
                  minimumFractionDigits: 0
                }).format(costs.totalCosts)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Profit Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold mb-4 text-blue-900">{t('financePage.reports.profitLoss.profitSummary')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">{t('grossProfit')}</span>
                <span className="font-semibold text-gray-900">
                  {new Intl.NumberFormat('sv-SE', {
                    style: 'currency',
                    currency: currency,
                    minimumFractionDigits: 0
                  }).format(profit.grossProfit)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">{t('financePage.reports.profitLoss.grossProfitMargin')}</span>
                <span className="font-semibold text-gray-900">
                  {profit.grossProfitMargin.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-blue-200">
                <span className="font-bold text-gray-900">{t('netProfit')}</span>
                <span className="font-bold text-lg text-blue-700">
                  {new Intl.NumberFormat('sv-SE', {
                    style: 'currency',
                    currency: currency,
                    minimumFractionDigits: 0
                  }).format(profit.netProfit)}
                </span>
              </div>
            </div>
          </div>
          <div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">{t('financePage.reports.profitLoss.netProfitMargin')}</span>
                <span className="font-semibold text-gray-900">
                  {profit.netProfitMargin.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">EBITDA</span>
                <span className="font-semibold text-gray-900">
                  {new Intl.NumberFormat('sv-SE', {
                    style: 'currency',
                    currency: currency,
                    minimumFractionDigits: 0
                  }).format(profit.ebitda)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tax Information */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">{t('financePage.reports.profitLoss.taxInfo')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">{t('financePage.reports.profitLoss.taxableIncome')}</div>
            <div className="text-xl font-bold text-gray-900">
              {new Intl.NumberFormat('sv-SE', {
                style: 'currency',
                currency: currency,
                minimumFractionDigits: 0
              }).format(tax.taxableIncome)}
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">{t('financePage.reports.profitLoss.taxRate')}</div>
            <div className="text-xl font-bold text-gray-900">
              {tax.taxRate.toFixed(1)}%
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">{t('financePage.reports.profitLoss.taxAmount')}</div>
            <div className="text-xl font-bold text-gray-900">
              {new Intl.NumberFormat('sv-SE', {
                style: 'currency',
                currency: currency,
                minimumFractionDigits: 0
              }).format(tax.taxAmount)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
