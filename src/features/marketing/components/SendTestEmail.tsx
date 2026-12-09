/**
 * SendTestEmail - Send test emails to verify template
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Send, Mail, CheckCircle, AlertCircle, Globe } from 'lucide-react';
import { EmailTemplate, TemplateLanguage } from '../types/email.types';
import { emailTemplateService } from '../services/email.service';
import { SAMPLE_TEMPLATE_DATA } from '../constants/email.constants';

interface SendTestEmailProps {
  template: EmailTemplate;
  onClose: () => void;
}

export const SendTestEmail: React.FC<SendTestEmailProps> = ({ template, onClose }) => {
  const { t } = useTranslation('admin');
  const [email, setEmail] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<TemplateLanguage>('en');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{
    type: 'success' | 'error' | 'warning';
    message: string;
  } | null>(null);

  const availableLanguages = template.content || [];

  // Auto-select an available language if the current selection has no content
  useEffect(() => {
    if (availableLanguages.length > 0 && !availableLanguages.some(c => c.language === selectedLanguage)) {
      setSelectedLanguage(availableLanguages[0].language);
    }
  }, [template, availableLanguages, selectedLanguage]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setResult({
        type: 'error',
        message: t('marketingPage.templates.testEmail.emailRequired')
      });
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setResult({
        type: 'error',
        message: t('marketingPage.templates.testEmail.emailInvalid')
      });
      return;
    }

    setSending(true);
    setResult(null);

    try {
      const response = await emailTemplateService.sendTestEmail({
        templateId: template.id,
        language: selectedLanguage,
        recipientEmail: email,
        testData: SAMPLE_TEMPLATE_DATA
      });

      if (response.success && response.simulated) {
        setResult({
          type: 'warning',
          message: t('marketingPage.templates.testEmail.simulatedWarning')
        });
      } else if (response.success) {
        setResult({
          type: 'success',
          message: response.message || t('marketingPage.templates.testEmail.sentSuccess', { email })
        });
        // Clear email after 3 seconds
        setTimeout(() => {
          setEmail('');
          setResult(null);
        }, 3000);
      } else {
        setResult({
          type: 'error',
          message: response.error || t('marketingPage.templates.testEmail.sendFailed')
        });
      }
    } catch (error) {
      setResult({
        type: 'error',
        message: error instanceof Error ? error.message : t('marketingPage.templates.testEmail.sendFailed')
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Mail className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{t('marketingPage.templates.testEmail.title')}</h2>
              <p className="text-sm text-gray-600 mt-1">
                {template.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSend} className="p-6 space-y-6">
          {/* Language Selection */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Globe className="w-4 h-4" />
              {t('marketingPage.templates.testEmail.language')}
            </label>
            {availableLanguages.length === 0 ? (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800">
                    {t('marketingPage.templates.testEmail.noContent')}
                  </p>
                </div>
              </div>
            ) : (
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value as TemplateLanguage)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {availableLanguages.map((content) => (
                  <option key={content.language} value={content.language}>
                    {content.language === 'en'
                      ? `🇬🇧 ${t('marketingPage.templates.english')}`
                      : `🇸🇪 ${t('marketingPage.templates.swedish')}`}{' '}
                    - {content.subject}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('marketingPage.templates.testEmail.recipientLabel')}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder={t('marketingPage.templates.testEmail.recipientPlaceholder')}
              required
              disabled={sending}
            />
            <p className="mt-2 text-xs text-gray-500">
              {t('marketingPage.templates.testEmail.recipientHint')}
            </p>
          </div>

          {/* Result Message */}
          {result && (
            <div
              className={`p-4 rounded-lg ${
                result.type === 'success'
                  ? 'bg-green-50 border border-green-200'
                  : result.type === 'warning'
                    ? 'bg-amber-50 border border-amber-200'
                    : 'bg-red-50 border border-red-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {result.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${result.type === 'warning' ? 'text-amber-600' : 'text-red-600'}`} />
                )}
                <p
                  className={`text-sm ${
                    result.type === 'success'
                      ? 'text-green-800'
                      : result.type === 'warning'
                        ? 'text-amber-800'
                        : 'text-red-800'
                  }`}
                >
                  {result.message}
                </p>
              </div>
            </div>
          )}

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">
              {t('marketingPage.templates.testEmail.infoTitle')}
            </h4>
            <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
              <li>{t('marketingPage.templates.testEmail.info1')}</li>
              <li>{t('marketingPage.templates.testEmail.info2')}</li>
              <li>{t('marketingPage.templates.testEmail.info3')}</li>
              <li>{t('marketingPage.templates.testEmail.info4')}</li>
            </ul>
          </div>

          {/* Sample Data Preview */}
          <details className="text-sm">
            <summary className="font-medium text-gray-700 cursor-pointer hover:text-gray-900">
              {t('marketingPage.templates.testEmail.sampleDataTitle')}
            </summary>
            <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200 max-h-48 overflow-y-auto">
              <dl className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <dt className="font-medium text-gray-700">{t('marketingPage.templates.testEmail.customerName')}:</dt>
                  <dd className="text-gray-600">John Doe</dd>

                  <dt className="font-medium text-gray-700">{t('bookingId')}:</dt>
                  <dd className="text-gray-600">BK-2025-001</dd>

                  <dt className="font-medium text-gray-700">{t('marketingPage.templates.testEmail.tourName')}:</dt>
                  <dd className="text-gray-600">Arctic Aurora Adventure</dd>

                  <dt className="font-medium text-gray-700">{t('marketingPage.templates.testEmail.tourDate')}:</dt>
                  <dd className="text-gray-600">2025-12-15</dd>

                  <dt className="font-medium text-gray-700">{t('totalAmount')}:</dt>
                  <dd className="text-gray-600">15,000 SEK</dd>
                </div>
              </dl>
            </div>
          </details>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            disabled={sending}
          >
            {t('cancel')}
          </button>
          <button
            onClick={handleSend}
            disabled={sending || !email || availableLanguages.length === 0}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                {t('sendingEmails')}
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                {t('marketingPage.templates.testEmail.title')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
