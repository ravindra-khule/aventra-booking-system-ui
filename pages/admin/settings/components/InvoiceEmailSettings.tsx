import React from 'react';
import { useTranslation } from 'react-i18next';

export interface InvoiceEmailSettingsValue {
  enabled: boolean;
  partialEnabled: boolean;
}

interface InvoiceEmailSettingsProps {
  settings: InvoiceEmailSettingsValue;
  onChange: (settings: InvoiceEmailSettingsValue) => void;
}

export const InvoiceEmailSettings: React.FC<InvoiceEmailSettingsProps> = ({
  settings,
  onChange,
}) => {
  const { t } = useTranslation('settings');

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('email.invoice.title')}</h3>
      <p className="text-sm text-gray-500 mb-6">
        {t('email.invoice.description')}
      </p>

      <div className="space-y-4">
        <div>
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(e) => onChange({ ...settings, enabled: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              {t('email.invoice.autoSend')}
            </span>
          </label>
          <p className="mt-1 ml-7 text-sm text-gray-500">
            {t('email.invoice.autoSendHelp')}
          </p>
        </div>

        <div className={settings.enabled ? '' : 'opacity-50'}>
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={settings.partialEnabled}
              disabled={!settings.enabled}
              onChange={(e) => onChange({ ...settings, partialEnabled: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              {t('email.invoice.partial')}
            </span>
          </label>
          <p className="mt-1 ml-7 text-sm text-gray-500">
            {t('email.invoice.partialHelp')}
          </p>
        </div>
      </div>
    </div>
  );
};
