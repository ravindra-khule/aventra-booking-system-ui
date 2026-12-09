import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X } from 'lucide-react';

interface LogsFilterProps {
  filters: {
    logType: string;
    dateRange: string;
    searchQuery: string;
    severity: string;
  };
  onFilterChange: (filters: any) => void;
}

export const LogsFilter: React.FC<LogsFilterProps> = ({ filters, onFilterChange }) => {
  const { t } = useTranslation('settings');
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, searchQuery: e.target.value });
  };

  const handleDateRangeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, dateRange: e.target.value });
  };

  const handleSeverityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, severity: e.target.value });
  };

  const handleClearFilters = () => {
    onFilterChange({
      logType: 'all',
      dateRange: 'last7days',
      searchQuery: '',
      severity: 'all',
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={18} />
        <input
          type="text"
          placeholder={t('logs.filters.searchPlaceholder')}
          value={filters.searchQuery}
          onChange={handleSearchChange}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">{t('logs.filters.dateRange')}</label>
          <select
            value={filters.dateRange}
            onChange={handleDateRangeChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="last1hour">{t('logs.filters.last1hour')}</option>
            <option value="last24hours">{t('logs.filters.last24hours')}</option>
            <option value="last7days">{t('logs.filters.last7days')}</option>
            <option value="last30days">{t('logs.filters.last30days')}</option>
            <option value="custom">{t('logs.filters.customRange')}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">{t('logs.filters.severityLevel')}</label>
          <select
            value={filters.severity}
            onChange={handleSeverityChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">{t('logs.filters.allLevels')}</option>
            <option value="critical">{t('logs.filters.critical')}</option>
            <option value="error">{t('logs.filters.error')}</option>
            <option value="warning">{t('logs.filters.warning')}</option>
            <option value="info">{t('logs.filters.info')}</option>
            <option value="debug">{t('logs.filters.debug')}</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={handleClearFilters}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-2"
          >
            <X size={16} />
            {t('logs.filters.clearFilters')}
          </button>
        </div>
      </div>
    </div>
  );
};
