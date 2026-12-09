import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LogsFilter } from './LogsFilter';
import { LogsTable } from './LogsTable';
import { LogsExport } from './LogsExport';
import { LogsStats } from './LogsStats';
import { Settings } from 'lucide-react';

export const Logs: React.FC = () => {
  const { t } = useTranslation('settings');
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState({
    logType: 'all',
    dateRange: 'last7days',
    searchQuery: '',
    severity: 'all',
  });

  const logTabs = [
    { id: 'all', label: t('logs.tabs.all'), icon: '📋' },
    { id: 'errors', label: t('logs.tabs.errors'), icon: '❌' },
    { id: 'activity', label: t('logs.tabs.activity'), icon: '👥' },
    { id: 'api', label: t('logs.tabs.api'), icon: '🔌' },
    { id: 'auth', label: t('logs.tabs.auth'), icon: '🔐' },
    { id: 'security', label: t('logs.tabs.security'), icon: '🛡️' },
    { id: 'performance', label: t('logs.tabs.performance'), icon: '⚡' },
    { id: 'database', label: t('logs.tabs.database'), icon: '💾' },
  ];

  return (
    <div className="container px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('logs.title')}</h1>
          <p className="text-gray-600 mt-1">{t('logs.subtitle')}</p>
        </div>
        <div className="flex gap-3">
          <LogsExport />
          <button className="p-2 hover:bg-gray-100 rounded-lg transition">
            <Settings size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <LogsStats />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200">
        {logTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition ${
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter & Search */}
      <LogsFilter filters={filters} onFilterChange={setFilters} />

      {/* Logs Table */}
      <LogsTable activeTab={activeTab} filters={filters} />
    </div>
    </div>
  );
};
