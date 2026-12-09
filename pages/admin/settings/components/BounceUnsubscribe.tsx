import React from 'react';
import { useTranslation } from 'react-i18next';
import { BounceUnsubscribeSettings, BounceHandlingMethod } from '../types/emailSettings';

interface BounceUnsubscribeComponentProps {
  settings: BounceUnsubscribeSettings;
  onChange: (settings: BounceUnsubscribeSettings) => void;
}

export const BounceUnsubscribeComponent: React.FC<BounceUnsubscribeComponentProps> = ({
  settings,
  onChange,
}) => {
  const { t } = useTranslation('settings');

  const handleBounceChange = (field: string, value: any) => {
    onChange({
      ...settings,
      bounceHandling: {
        ...settings.bounceHandling,
        [field]: value,
      },
    });
  };

  const handleUnsubscribeChange = (field: string, value: any) => {
    onChange({
      ...settings,
      unsubscribe: {
        ...settings.unsubscribe,
        [field]: value,
      },
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">{t('email.bounce.title')}</h3>

      <div className="space-y-8">
        {/* Bounce Handling Section */}
        <div className="border-b border-gray-200 pb-6">
          <h4 className="font-semibold text-gray-900 mb-4">{t('email.bounce.handling')}</h4>

          <div className="space-y-4">
            {/* Bounce Method */}
            <div>
              <label htmlFor="bounce-method" className="block text-sm font-medium text-gray-700 mb-2">
                {t('email.bounce.method')}
              </label>
              <select
                id="bounce-method"
                value={settings.bounceHandling.method}
                onChange={(e) => handleBounceChange('method', e.target.value as BounceHandlingMethod)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="automatic">
                  {t('email.bounce.methodAutomatic')}
                </option>
                <option value="webhook">
                  {t('email.bounce.methodWebhook')}
                </option>
                <option value="manual">
                  {t('email.bounce.methodManual')}
                </option>
              </select>
              <p className="mt-1 text-sm text-gray-500">
                {t('email.bounce.methodHelp')}
              </p>
            </div>

            {/* Bounce Details by Method */}
            {settings.bounceHandling.method === 'automatic' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">{t('email.bounce.automaticTitle')}</span> {t('email.bounce.automaticInfo')}
                </p>
              </div>
            )}

            {settings.bounceHandling.method === 'webhook' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-3">
                <p className="text-sm text-green-800">
                  <span className="font-semibold">{t('email.bounce.webhookTitle')}</span> {t('email.bounce.webhookInfo')}
                </p>
                <div className="bg-white rounded p-3 font-mono text-xs text-gray-700">
                  https://api.swettbooking.com/webhooks/email/bounce
                </div>
              </div>
            )}

            {settings.bounceHandling.method === 'manual' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  <span className="font-semibold">{t('email.bounce.manualTitle')}</span> {t('email.bounce.manualInfo')}
                </p>
              </div>
            )}

            {/* Notify on Bounce */}
            <div className="pt-4 border-t border-gray-200">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.bounceHandling.notifyOnBounce}
                  onChange={(e) => handleBounceChange('notifyOnBounce', e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  {t('email.bounce.notify')}
                </span>
              </label>
              <p className="mt-1 text-sm text-gray-500">
                {t('email.bounce.notifyHelp')}
              </p>
            </div>
          </div>
        </div>

        {/* Unsubscribe Section */}
        <div>
          <h4 className="font-semibold text-gray-900 mb-4">{t('email.bounce.unsubscribeTitle')}</h4>

          <div className="space-y-4">
            {/* Enable Unsubscribe */}
            <div>
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.unsubscribe.enabled}
                  onChange={(e) => handleUnsubscribeChange('enabled', e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  {t('email.bounce.enableUnsubscribe')}
                </span>
              </label>
              <p className="mt-1 text-sm text-gray-500">
                {t('email.bounce.enableUnsubscribeHelp')}
              </p>
            </div>

            {settings.unsubscribe.enabled && (
              <>
                {/* Custom Unsubscribe URL */}
                <div>
                  <label htmlFor="unsubscribe-url" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('email.bounce.customUrl')}
                  </label>
                  <input
                    id="unsubscribe-url"
                    type="url"
                    placeholder="https://swettbooking.com/unsubscribe"
                    value={settings.unsubscribe.customUrl}
                    onChange={(e) => handleUnsubscribeChange('customUrl', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    {t('email.bounce.customUrlHelp')}
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800 mb-2">
                    <span className="font-semibold">{t('email.bounce.headerTitle')}</span> {t('email.bounce.headerInfo')}
                  </p>
                  <div className="bg-white rounded p-2 font-mono text-xs text-gray-700 overflow-x-auto">
                    List-Unsubscribe: &lt;{'{URL}'}&gt;
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Compliance Info */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-3">{t('email.bounce.complianceTitle')}</h4>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              <span><strong>CAN-SPAM:</strong> {t('email.bounce.canSpam')}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              <span><strong>GDPR:</strong> {t('email.bounce.gdpr')}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              <span><strong>DKIM/SPF:</strong> {t('email.bounce.dkimSpf')}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
