import React, { useState } from 'react';
import { X, AlertCircle, Check } from 'lucide-react';
import { CustomerGroupService } from '../../services/group.service';
import { useAuth } from '../../../../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import styles from '../styles/BulkActions.module.css';

interface BulkActionsDialogProps {
  groupIds: string[];
  onClose: () => void;
}

export const BulkActionsDialog: React.FC<BulkActionsDialogProps> = ({
  groupIds,
  onClose,
}) => {
  const { isSuperAdmin } = useAuth();
  const { t } = useTranslation('admin');
  const [action, setAction] = useState<
    'activate' | 'deactivate' | 'delete' | 'addTag' | 'applyDiscount' | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');
  const [discountData, setDiscountData] = useState({
    type: 'percentage' as 'percentage' | 'fixed',
    value: 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!action) return;

    setError(null);
    setLoading(true);

    try {
      const payload: any = {};

      if (action === 'addTag' && tagInput) {
        payload.tag = tagInput;
      } else if (action === 'applyDiscount') {
        payload.discountType = discountData.type;
        payload.discountValue = discountData.value;
      }

      await CustomerGroupService.bulkAction({
        groupIds,
        action,
        payload: Object.keys(payload).length > 0 ? payload : undefined,
      });

      setCompleted(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('customersPage.actionFailed'));
      setLoading(false);
    }
  };

  if (completed) {
    return (
      <div className={styles['bulk-overlay']}>
        <div className={styles['bulk-dialog']}>
          <div className={styles['success-state']}>
            <div className={styles['success-icon']}>
              <Check size={32} />
            </div>
            <h3>{t('customersPage.successTitle')}</h3>
            <p>{t('customersPage.actionCompleted', { count: groupIds.length })}</p>
          </div>
        </div>
      </div>
    );
  }

  const getActionDescription = () => {
    switch (action) {
      case 'activate':
        return t('customersPage.activateGroups', { count: groupIds.length });
      case 'deactivate':
        return t('customersPage.deactivateGroups', { count: groupIds.length });
      case 'delete':
        return t('customersPage.deleteGroupsPermanently', { count: groupIds.length });
      case 'addTag':
        return t('customersPage.addTagToGroups', { tag: tagInput, count: groupIds.length });
      case 'applyDiscount':
        return t('customersPage.applyDiscountToGroups', {
          discount: discountData.type === 'percentage' ? `${discountData.value}%` : `$${discountData.value}`,
          count: groupIds.length,
        });
      default:
        return null;
    }
  };

  return (
    <div className={styles['bulk-overlay']}>
      <div className={styles['bulk-dialog']}>
        {/* Header */}
        <div className={styles['dialog-header']}>
          <h2>{t('bulkActions')}</h2>
          <button className={styles['close-btn']} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles['dialog-content']}>
            {!action ? (
              <div className={styles['action-grid']}>
                <button
                  type="button"
                  className={styles['action-card']}
                  onClick={() => setAction('activate')}
                >
                  <div className={`${styles['action-icon']} ${styles.activate}`}>✓</div>
                  <div className={styles['action-name']}>{t('customersPage.activate')}</div>
                  <div className={styles['action-desc']}>{t('customersPage.activateDesc')}</div>
                </button>

                <button
                  type="button"
                  className={styles['action-card']}
                  onClick={() => setAction('deactivate')}
                >
                  <div className={`${styles['action-icon']} ${styles.deactivate}`}>✕</div>
                  <div className={styles['action-name']}>{t('customersPage.deactivate')}</div>
                  <div className={styles['action-desc']}>{t('customersPage.deactivateDesc')}</div>
                </button>

                <button
                  type="button"
                  className={styles['action-card']}
                  onClick={() => setAction('addTag')}
                >
                  <div className={`${styles['action-icon']} ${styles.addTag}`}>#</div>
                  <div className={styles['action-name']}>{t('customersPage.addTag')}</div>
                  <div className={styles['action-desc']}>{t('customersPage.addTagDesc')}</div>
                </button>

                <button
                  type="button"
                  className={styles['action-card']}
                  onClick={() => setAction('applyDiscount')}
                >
                  <div className={`${styles['action-icon']} ${styles.discount}`}>$</div>
                  <div className={styles['action-name']}>{t('customersPage.discount')}</div>
                  <div className={styles['action-desc']}>{t('customersPage.discountDesc')}</div>
                </button>

                <button
                  type="button"
                  className={`${styles['action-card']} ${styles.delete}`}
                  onClick={() => setAction('delete')}
                  disabled={!isSuperAdmin}
                  style={!isSuperAdmin ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
                  title={isSuperAdmin ? undefined : t('onlySuperAdminCanDelete')}
                >
                  <div className={`${styles['action-icon']} ${styles.delete}`}>🗑</div>
                  <div className={styles['action-name']}>{t('delete')}</div>
                  <div className={styles['action-desc']}>{t('customersPage.removeGroups')}</div>
                </button>
              </div>
            ) : (
              <div className={styles['action-form']}>
                <div className={styles['form-header']}>
                  <button
                    type="button"
                    className={styles['back-btn']}
                    onClick={() => {
                      setAction(null);
                      setError(null);
                    }}
                  >
                    ← {t('customersPage.back')}
                  </button>
                  <h3>{getActionDescription()}</h3>
                </div>

                {action === 'addTag' && (
                  <div className={styles['form-group']}>
                    <label htmlFor="tag">{t('customersPage.tagName')}</label>
                    <input
                      type="text"
                      id="tag"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      placeholder={t('customersPage.enterTagName')}
                      className={styles['form-input']}
                      autoFocus
                    />
                  </div>
                )}

                {action === 'applyDiscount' && (
                  <div className={styles['form-group']}>
                    <label>{t('customersPage.discountSettings')}</label>
                    <div className={styles['form-row']}>
                      <div className={styles['form-col']}>
                        <label htmlFor="discountType">{t('type')}</label>
                        <select
                          id="discountType"
                          value={discountData.type}
                          onChange={(e) =>
                            setDiscountData((prev) => ({
                              ...prev,
                              type: e.target.value as 'percentage' | 'fixed',
                            }))
                          }
                          className={styles['form-input']}
                        >
                          <option value="percentage">{t('percentage')} (%)</option>
                          <option value="fixed">{t('fixedAmount')} ($)</option>
                        </select>
                      </div>
                      <div className={styles['form-col']}>
                        <label htmlFor="discountValue">{t('value')}</label>
                        <input
                          type="number"
                          id="discountValue"
                          value={discountData.value}
                          onChange={(e) =>
                            setDiscountData((prev) => ({
                              ...prev,
                              value: parseFloat(e.target.value) || 0,
                            }))
                          }
                          placeholder="0"
                          min="0"
                          className={styles['form-input']}
                          autoFocus
                        />
                      </div>
                    </div>
                  </div>
                )}

                {action === 'delete' && (
                  <div className={styles['warning-box']}>
                    <AlertCircle size={20} />
                    <div>
                      <strong>{t('customersPage.cannotBeUndone')}</strong>
                      <p>
                        {t('customersPage.groupsWillBeDeleted', { count: groupIds.length })}
                      </p>
                    </div>
                  </div>
                )}

                {error && <div className={styles['error-message']}>{error}</div>}
              </div>
            )}
          </div>

          {/* Footer */}
          {action && (
            <div className={styles['dialog-footer']}>
              <button
                type="button"
                onClick={() => {
                  setAction(null);
                  setError(null);
                }}
                className={`${styles.btn} ${styles['btn-secondary']}`}
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                disabled={
                  loading ||
                  (action === 'addTag' && !tagInput) ||
                  (action === 'applyDiscount' && discountData.value <= 0)
                }
                className={`${styles.btn} ${
                  action === 'delete' ? styles['btn-danger'] : styles['btn-primary']
                }`}
              >
                {loading ? t('customersPage.processing') : t('customersPage.confirm')}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
