import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, X } from 'lucide-react';

interface LogoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (preview: string, fileName: string) => void;
}

export const LogoUploadModal: React.FC<LogoUploadModalProps> = ({
  isOpen,
  onClose,
  onUpload,
}) => {
  const { t } = useTranslation('settings');
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert(t('company.logoModal.invalidFileType'));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert(t('company.logoModal.fileTooLarge'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);
      setFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleUpload = () => {
    if (preview && fileName) {
      onUpload(preview, fileName);
      resetModal();
    }
  };

  const resetModal = () => {
    setPreview(null);
    setFileName('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">{t('company.logoModal.title')}</h2>
          <button
            onClick={resetModal}
            className="p-1 hover:bg-gray-100 rounded-lg transition"
          >
            <X size={24} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        {!preview ? (
          <>
            {/* Drag and Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition ${dragActive
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 bg-gray-50 hover:border-gray-400'
                }`}
            >
              <Upload size={40} className="mx-auto text-gray-400 mb-3" />
              <p className="text-sm font-medium text-gray-700 mb-1">
                {t('company.logoModal.dragDrop')}
              </p>
              <p className="text-xs text-gray-500 mb-4">
                {t('company.logoModal.orClick')}
              </p>
              <label className="inline-block px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition cursor-pointer">
                {t('company.logoModal.chooseFile')}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </label>
            </div>

            {/* Info */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-900">
                <strong>{t('company.logoModal.supportedFormats')}</strong> {t('company.logoModal.formatsValue')}
                <br />
                <strong>{t('company.logoModal.maxSize')}</strong> {t('company.logoModal.maxSizeValue')}
                <br />
                <strong>{t('company.logoModal.recommended')}</strong> {t('company.logoModal.recommendedValue')}
              </p>
            </div>
          </>
        ) : (
          <>
            {/* Preview */}
            <div className="bg-gray-50 rounded-lg p-6 mb-4 border border-gray-200">
              <div className="flex flex-col items-center">
                <div className="w-40 h-40 bg-white border border-gray-200 rounded-lg flex items-center justify-center mb-3 overflow-hidden">
                  <img
                    src={preview}
                    alt={t('company.logoModal.previewAlt')}
                    className="w-full h-full object-contain p-2"
                  />
                </div>
                <p className="text-sm text-gray-600 text-center">
                  <strong>{t('company.logoModal.fileLabel')}</strong> {fileName}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setPreview(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                {t('company.logoModal.change')}
              </button>
              <button
                onClick={handleUpload}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium"
              >
                {t('company.logoModal.upload')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
