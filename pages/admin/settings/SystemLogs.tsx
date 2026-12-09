import React from 'react';
import { useTranslation } from 'react-i18next';
import { ComingSoon } from '../../../components/ComingSoon';

export const SystemLogs: React.FC = () => {
  const { t } = useTranslation('settings');

  return (
    <ComingSoon
      title={t('logs.comingSoon.title')}
      description={t('logs.comingSoon.description')}
      features={[
        t('logs.comingSoon.features.applicationErrors'),
        t('logs.comingSoon.features.userActivity'),
        t('logs.comingSoon.features.apiRequests'),
        t('logs.comingSoon.features.authentication'),
        t('logs.comingSoon.features.securityEvents'),
        t('logs.comingSoon.features.performanceMetrics'),
        t('logs.comingSoon.features.databaseQueries'),
        t('logs.comingSoon.features.searchAndFilter'),
        t('logs.comingSoon.features.retentionPolicies'),
        t('logs.comingSoon.features.exportLogs'),
        t('logs.comingSoon.features.realTimeMonitoring'),
      ]}
    />
  );
};
