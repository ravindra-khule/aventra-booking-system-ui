import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Mail,
  TrendingUp,
  DollarSign,
  PieChart,
  Calendar,
  RefreshCw,
  Clock
} from 'lucide-react';
import {
  ReportFiltersComponent,
  RevenueReportView,
  ProfitLossReportView
} from '../../../src/features/finance/components';
import {
  ReportType,
  ReportPeriod,
  ReportFilters,
  RevenueReport,
  ProfitLossStatement,
  CashFlowAnalysis,
  ExportFormat
} from '../../../src/features/finance/types/report.types';
import { ReportService } from '../../../src/features/finance/services/report.service';
import { getActiveCurrency } from '../../../src/shared/utils';
import { useCurrency } from '../../../src/shared/hooks';
import { useTranslation } from 'react-i18next';

type ReportTab = 'revenue' | 'profit-loss' | 'cash-flow' | 'forecast' | 'tax' | 'commission' | 'payment-methods' | 'refunds';

export const FinanceReports: React.FC = () => {
  const { t } = useTranslation('admin');
  useCurrency(); // re-render when the site currency changes
  const [activeTab, setActiveTab] = useState<ReportTab>('revenue');
  const [filters, setFilters] = useState<ReportFilters>({
    dateFrom: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    dateTo: new Date().toISOString().split('T')[0],
    period: ReportPeriod.THIS_MONTH,
    currency: getActiveCurrency(),
    compareWithPrevious: false
  });
  const [loading, setLoading] = useState(false);
  const [revenueReport, setRevenueReport] = useState<RevenueReport | null>(null);
  const [profitLossReport, setProfitLossReport] = useState<ProfitLossStatement | null>(null);
  const [cashFlowReport, setCashFlowReport] = useState<CashFlowAnalysis | null>(null);

  // Load data when filters or active tab changes
  useEffect(() => {
    loadReportData();
  }, [activeTab, filters.period]);

  const loadReportData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'revenue':
          const revReport = await ReportService.generateRevenueReport(filters);
          setRevenueReport(revReport);
          break;
        case 'profit-loss':
          const plReport = await ReportService.generateProfitLossStatement(filters);
          setProfitLossReport(plReport);
          break;
        case 'cash-flow':
          const cfReport = await ReportService.generateCashFlowAnalysis(filters);
          setCashFlowReport(cfReport);
          break;
        // Add other report types as needed
      }
    } catch (error) {
      console.error('Failed to load report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: ExportFormat) => {
    try {
      // Create a temporary report object for export
      let reportData: any = null;
      let reportType: ReportType = ReportType.REVENUE;

      switch (activeTab) {
        case 'revenue':
          reportData = revenueReport;
          reportType = ReportType.REVENUE;
          break;
        case 'profit-loss':
          reportData = profitLossReport;
          reportType = ReportType.PROFIT_LOSS;
          break;
        case 'cash-flow':
          reportData = cashFlowReport;
          reportType = ReportType.CASH_FLOW;
          break;
      }

      if (!reportData) {
        alert(t('financePage.reports.noReportData'));
        return;
      }

      const report = {
        id: `report-${Date.now()}`,
        type: reportType,
        title: `${activeTab} Report`,
        description: `Generated on ${new Date().toLocaleString()}`,
        generatedAt: new Date().toISOString(),
        generatedBy: 'current-user',
        filters,
        data: reportData
      };

      const blob = await ReportService.exportReport(report, {
        format,
        includeCharts: true,
        includeSummary: true,
        includeDetails: true,
        filename: `${activeTab}-report-${new Date().toISOString().split('T')[0]}`
      });

      // Trigger download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeTab}-report-${new Date().toISOString().split('T')[0]}.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      alert(t('financePage.reports.exported', { format }));
    } catch (error) {
      console.error('Export failed:', error);
      alert(t('financePage.reports.exportFailed'));
    }
  };

  const handleScheduleReport = () => {
    alert(t('financePage.reports.scheduleComingSoon'));
  };

  const tabs = [
    { id: 'revenue' as ReportTab, label: t('financePage.reports.tabs.revenue'), icon: DollarSign },
    { id: 'profit-loss' as ReportTab, label: t('financePage.reports.tabs.profitLoss'), icon: TrendingUp },
    { id: 'cash-flow' as ReportTab, label: t('financePage.reports.tabs.cashFlow'), icon: PieChart },
    { id: 'forecast' as ReportTab, label: t('financePage.reports.tabs.forecast'), icon: Calendar },
    { id: 'tax' as ReportTab, label: t('financePage.reports.tabs.tax'), icon: FileText },
    { id: 'commission' as ReportTab, label: t('financePage.reports.tabs.commission'), icon: DollarSign },
    { id: 'payment-methods' as ReportTab, label: t('payments'), icon: DollarSign },
    { id: 'refunds' as ReportTab, label: t('financePage.reports.tabs.refunds'), icon: RefreshCw }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('financePage.reports.title')}</h1>
          <p className="text-gray-600 mt-1">
            {t('financePage.reports.subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleExport(ExportFormat.EXCEL)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            {t('financePage.reports.exportExcel')}
          </button>
          <button
            onClick={() => handleExport(ExportFormat.CSV)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            {t('financePage.reports.exportCsv')}
          </button>
          <button
            onClick={handleScheduleReport}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
          >
            <Mail className="h-4 w-4" />
            {t('financePage.reports.schedule')}
          </button>
        </div>
      </div>

      {/* Report Type Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap
                    ${activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Filters */}
      <ReportFiltersComponent
        filters={filters}
        onChange={setFilters}
        showTourFilter={true}
        showCustomerFilter={false}
        showGroupBy={true}
      />

      {/* Report Content */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">{t('financePage.reports.loadingReport')}</p>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'revenue' && revenueReport && (
              <RevenueReportView report={revenueReport} />
            )}
            
            {activeTab === 'profit-loss' && profitLossReport && (
              <ProfitLossReportView report={profitLossReport} />
            )}
            
            {activeTab === 'cash-flow' && cashFlowReport && (
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold mb-4">{t('financePage.reports.cashFlowTitle')}</h3>
                <p className="text-gray-600">{t('financePage.reports.cashFlowComingSoon')}</p>
              </div>
            )}
            
            {(activeTab === 'forecast' || activeTab === 'tax' || activeTab === 'commission' || 
              activeTab === 'payment-methods' || activeTab === 'refunds') && (
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="text-center py-12">
                  <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {t('financePage.reports.reportTitle', { label: tabs.find(tab => tab.id === activeTab)?.label })}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {t('financePage.reports.underDevelopment')}
                  </p>
                  <div className="max-w-md mx-auto text-left">
                    <h4 className="font-medium text-gray-900 mb-2">{t('financePage.reports.plannedFeatures')}</h4>
                    <ul className="space-y-1 text-sm text-gray-600">
                      {activeTab === 'forecast' && (
                        <>
                          <li>• {t('financePage.reports.features.forecastBookings')}</li>
                          <li>• {t('financePage.reports.features.forecastRevenue')}</li>
                          <li>• {t('financePage.reports.features.forecastConfidence')}</li>
                        </>
                      )}
                      {activeTab === 'tax' && (
                        <>
                          <li>• {t('financePage.reports.features.taxVat')}</li>
                          <li>• {t('financePage.reports.features.taxMonthly')}</li>
                          <li>• {t('financePage.reports.features.taxReports')}</li>
                        </>
                      )}
                      {activeTab === 'commission' && (
                        <>
                          <li>• {t('financePage.reports.features.commissionTracking')}</li>
                          <li>• {t('financePage.reports.features.commissionStatus')}</li>
                          <li>• {t('financePage.reports.features.commissionAnalysis')}</li>
                        </>
                      )}
                      {activeTab === 'payment-methods' && (
                        <>
                          <li>• {t('financePage.reports.features.paymentMethodsBreakdown')}</li>
                          <li>• {t('financePage.reports.features.paymentMethodsVolume')}</li>
                          <li>• {t('financePage.reports.features.paymentMethodsAverage')}</li>
                        </>
                      )}
                      {activeTab === 'refunds' && (
                        <>
                          <li>• {t('financePage.reports.features.refundsStats')}</li>
                          <li>• {t('financePage.reports.features.refundsAnalysis')}</li>
                          <li>• {t('financePage.reports.features.refundsLostRevenue')}</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
