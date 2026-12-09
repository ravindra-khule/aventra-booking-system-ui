import React from 'react';
import { useTranslation } from 'react-i18next';
import { CompanyDescription } from '../types/companyInfo';
import { FileText } from 'lucide-react';
import { RichTextEditor } from './RichTextEditor';

interface CompanyDescriptionProps {
  data: CompanyDescription;
  onChange: (data: CompanyDescription) => void;
}

export const CompanyDescriptionSection: React.FC<CompanyDescriptionProps> = ({
  data,
  onChange,
}) => {
  const { t } = useTranslation('settings');

  const handleAboutTextChange = (aboutText: string) => {
    onChange({
      ...data,
      aboutText,
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
        <FileText size={20} className="text-blue-500" />
        {t('company.description.title')}
      </h3>
      <p className="text-sm text-gray-600 mb-6">
        {t('company.description.subtitle')}
      </p>

      <label className="block text-sm font-medium text-gray-700 mb-3">
        {t('company.description.aboutText')}
      </label>

      <RichTextEditor
        value={data.aboutText}
        onChange={handleAboutTextChange}
        placeholder={t('company.description.aboutPlaceholder')}
        rows={8}
      />

      <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <p className="text-sm text-amber-900">
          <strong>{t('company.description.guidelinesTitle')}</strong>
          <br />
          {t('company.description.guidelineConcise')}
          <br />
          {t('company.description.guidelineSelling')}
          <br />
          {t('company.description.guidelineLanguage')}
          <br />
          {t('company.description.guidelineValues')}
          <br />{t('company.description.guidelineLength')}
        </p>
      </div>
    </div>
  );
};
