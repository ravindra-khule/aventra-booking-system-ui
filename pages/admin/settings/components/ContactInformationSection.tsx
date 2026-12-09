import React from 'react';
import { useTranslation } from 'react-i18next';
import { ContactInformation } from '../types/companyInfo';
import { MapPin, Phone, Mail } from 'lucide-react';

interface ContactInformationProps {
  data: ContactInformation;
  onChange: (data: ContactInformation) => void;
}

export const ContactInformationSection: React.FC<ContactInformationProps> = ({
  data,
  onChange,
}) => {
  const { t } = useTranslation('settings');

  const handleAddressChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange({
      ...data,
      address: e.target.value,
    });
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      ...data,
      phoneNumber: e.target.value,
    });
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      ...data,
      emailAddress: e.target.value,
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">{t('company.contact.title')}</h3>

      {/* Address */}
      <div className="mb-6">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
          <MapPin size={16} className="text-blue-500" />
          {t('company.contact.address')}
        </label>
        <textarea
          value={data.address}
          onChange={handleAddressChange}
          placeholder={t('company.contact.addressPlaceholder')}
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
        />
        <p className="text-xs text-gray-500 mt-1">
          {t('company.contact.addressHelp')}
        </p>
      </div>

      {/* Phone Number */}
      <div className="mb-6">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
          <Phone size={16} className="text-green-500" />
          {t('company.contact.phone')}
        </label>
        <input
          type="tel"
          value={data.phoneNumber}
          onChange={handlePhoneChange}
          placeholder={t('company.contact.phonePlaceholder')}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
        />
        <p className="text-xs text-gray-500 mt-1">
          {t('company.contact.phoneHelp')}
        </p>
      </div>

      {/* Email Address */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
          <Mail size={16} className="text-purple-500" />
          {t('company.contact.email')}
        </label>
        <input
          type="email"
          value={data.emailAddress}
          onChange={handleEmailChange}
          placeholder={t('company.contact.emailPlaceholder')}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
        />
        <p className="text-xs text-gray-500 mt-1">
          {t('company.contact.emailHelp')}
        </p>
      </div>
    </div>
  );
};
