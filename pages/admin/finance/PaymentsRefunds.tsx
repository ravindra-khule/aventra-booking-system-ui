import React from 'react';
import { useTranslation } from 'react-i18next';
import { ComingSoon } from '../../../components/ComingSoon';

export const PaymentsRefunds: React.FC = () => {
  const { t } = useTranslation('admin');
  return (
    <ComingSoon
      title={t('paymentsRefunds')}
      description={t('financePage.comingSoon.payments.description')}
      features={t('financePage.comingSoon.payments.features', { returnObjects: true }) as string[]}
    />
  );
};
