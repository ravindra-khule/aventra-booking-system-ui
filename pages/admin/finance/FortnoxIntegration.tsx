import React from 'react';
import { useTranslation } from 'react-i18next';
import { ComingSoon } from '../../../components/ComingSoon';

export const FortnoxIntegration: React.FC = () => {
  const { t } = useTranslation('admin');
  return (
    <ComingSoon
      title={t('fortnoxIntegration')}
      description={t('financePage.comingSoon.fortnox.description')}
      features={t('financePage.comingSoon.fortnox.features', { returnObjects: true }) as string[]}
    />
  );
};
