/**
 * Itinerary Share Modal - Share itineraries with customers
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../../shared/components/ui';
import { X, Plus, Copy, CheckCircle } from 'lucide-react';
import styles from './ItineraryShareModal.module.css';

interface ItineraryShareModalProps {
  itineraryTitle: string;
  onShare: (emails: string[], options: any) => void;
  onClose: () => void;
}

export const ItineraryShareModal: React.FC<ItineraryShareModalProps> = ({
  itineraryTitle,
  onShare,
  onClose
}) => {
  const { t } = useTranslation('admin');
  const [emails, setEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');
  const [shareOptions, setShareOptions] = useState({
    allowDownload: true,
    allowPrint: true,
    publicShare: false,
    expiresAt: ''
  });
  const [copied, setCopied] = useState(false);

  const addEmail = () => {
    if (emailInput.trim() && emailInput.includes('@')) {
      setEmails([...emails, emailInput.trim()]);
      setEmailInput('');
    }
  };

  const removeEmail = (index: number) => {
    setEmails(emails.filter((_, i) => i !== index));
  };

  const handleShare = () => {
    if (emails.length === 0 && !shareOptions.publicShare) {
      alert(t('toursDetail.itinerary.shareModal.needEmailOrPublic'));
      return;
    }
    onShare(emails, shareOptions);
  };

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/itinerary-share/${Math.random().toString(36).substr(2, 9)}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>{t('toursDetail.itinerary.shareModal.title')}</h2>
          <button onClick={onClose} className={styles.closeBtn}>
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className={styles.content}>
          <p className={styles.subtitle}>{t('toursDetail.itinerary.shareModal.subtitle', { title: itineraryTitle })}</p>

          {/* Share Options */}
          <div className={styles.section}>
            <h3>{t('toursDetail.itinerary.shareModal.options')}</h3>
            <div className={styles.checkboxes}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={shareOptions.publicShare}
                  onChange={(e) => setShareOptions(prev => ({ ...prev, publicShare: e.target.checked }))}
                />
                <span>{t('toursDetail.itinerary.shareModal.publicShare')}</span>
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={shareOptions.allowDownload}
                  onChange={(e) => setShareOptions(prev => ({ ...prev, allowDownload: e.target.checked }))}
                />
                <span>{t('toursDetail.itinerary.shareModal.allowDownload')}</span>
              </label>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={shareOptions.allowPrint}
                  onChange={(e) => setShareOptions(prev => ({ ...prev, allowPrint: e.target.checked }))}
                />
                <span>{t('toursDetail.itinerary.shareModal.allowPrint')}</span>
              </label>
            </div>

            {shareOptions.publicShare && (
              <div className={styles.formGroup}>
                <label>{t('toursDetail.itinerary.shareModal.expires')}</label>
                <input
                  type="date"
                  value={shareOptions.expiresAt}
                  onChange={(e) => setShareOptions(prev => ({ ...prev, expiresAt: e.target.value }))}
                  className={styles.input}
                />
              </div>
            )}
          </div>

          {/* Share Link */}
          {shareOptions.publicShare && (
            <div className={styles.section}>
              <h3>{t('toursDetail.itinerary.shareModal.shareableLink')}</h3>
              <div className={styles.linkDisplay}>
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}/itinerary-share/${Math.random().toString(36).substr(2, 9)}`}
                  className={styles.linkInput}
                />
                <button
                  onClick={handleCopyLink}
                  className={`${styles.copyBtn} ${copied ? styles.copied : ''}`}
                >
                  {copied ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      {t('toursDetail.itinerary.shareModal.copied')}
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      {t('copy')}
                    </>
                  )}
                </button>
              </div>
              <p className={styles.hint}>
                {t('toursDetail.itinerary.shareModal.linkHint')}
              </p>
            </div>
          )}

          {/* Email Sharing */}
          <div className={styles.section}>
            <h3>{t('toursDetail.itinerary.shareModal.sendTo')}</h3>
            <div className={styles.emailInput}>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addEmail()}
                className={styles.input}
                placeholder={t('toursDetail.itinerary.shareModal.emailPlaceholder')}
              />
              <button onClick={addEmail} className={styles.addBtn}>
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {emails.length === 0 ? (
              <p className={styles.empty}>{t('toursDetail.itinerary.shareModal.noEmails')}</p>
            ) : (
              <div className={styles.emailList}>
                {emails.map((email, index) => (
                  <div key={index} className={styles.emailTag}>
                    {email}
                    <button onClick={() => removeEmail(index)}>×</button>
                  </div>
                ))}
              </div>
            )}

            <p className={styles.hint}>
              {t('toursDetail.itinerary.shareModal.emailHint')}
            </p>
          </div>
        </div>

        <div className={styles.footer}>
          <Button onClick={onClose} variant="secondary-dark">
            {t('cancel')}
          </Button>
          <Button onClick={handleShare} variant="primary">
            {t('toursDetail.itinerary.shareModal.shareButton')}
          </Button>
        </div>
      </div>
    </div>
  );
};
