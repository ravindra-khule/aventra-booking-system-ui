/**
 * A/B Testing Component
 * Create and manage A/B tests for campaigns
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, TrendingUp, Check, X as IconX } from 'lucide-react';
import { ABTestConfig, ABTestVariant, ABTestStatus, Campaign } from '../types/campaign.types';
import { CampaignAnalyticsService } from '../services/campaign.service';
import styles from './ABTesting.module.css';

interface ABTestingProps {
  campaign: Campaign;
  onTestUpdate: (config: ABTestConfig) => Promise<void>;
  isLoading?: boolean;
}

export const ABTesting: React.FC<ABTestingProps> = ({
  campaign,
  onTestUpdate,
  isLoading = false,
}) => {
  const { t } = useTranslation('admin');
  const [testConfig, setTestConfig] = useState<ABTestConfig | null>(campaign.abTestConfig || null);
  const [variants, setVariants] = useState<ABTestVariant[]>(campaign.abTestConfig?.variants || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    testName: testConfig?.testName || t('marketingPage.campaigns.abTest.defaultTestName'),
    testDuration: testConfig?.testDuration || 24,
  });

  useEffect(() => {
    if (campaign.hasABTest && campaign.id) {
      loadTestResults();
    }
  }, [campaign.id]);

  const loadTestResults = async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await CampaignAnalyticsService.getABTestResults(campaign.id);
      setTestConfig(results);
      setVariants(results.variants);
    } catch (error) {
      setError(error instanceof Error ? error.message : t('marketingPage.campaigns.abTest.errors.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleAddVariant = () => {
    const newVariant: ABTestVariant = {
      id: `variant-${Date.now()}`,
      name: t('marketingPage.campaigns.abTest.variantName', { n: variants.length + 1 }),
      isControl: variants.length === 0,
      percentage: Math.floor(100 / (variants.length + 1)),
      metrics: {
        sent: 0,
        delivered: 0,
        clicked: 0,
        converted: 0,
        conversionRate: 0,
        bounceRate: 0,
      },
    };
    setVariants([...variants, newVariant]);
  };

  const handleRemoveVariant = (id: string) => {
    const updated = variants.filter(v => v.id !== id);
    // Rebalance percentages
    const newPercentage = Math.floor(100 / Math.max(updated.length, 1));
    const rebalanced = updated.map(v => ({ ...v, percentage: newPercentage }));
    setVariants(rebalanced);
  };

  const handleVariantChange = (id: string, field: string, value: any) => {
    setVariants(variants.map(v => (v.id === id ? { ...v, [field]: value } : v)));
  };

  const validateTest = (): boolean => {
    if (variants.length < 2) {
      setError(t('marketingPage.campaigns.abTest.errors.minVariants'));
      return false;
    }

    const totalPercentage = variants.reduce((sum, v) => sum + v.percentage, 0);
    if (totalPercentage !== 100) {
      setError(t('marketingPage.campaigns.abTest.errors.percentage'));
      return false;
    }

    if (formData.testDuration < 1) {
      setError(t('marketingPage.campaigns.abTest.errors.minDuration'));
      return false;
    }

    return true;
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateTest()) {
      return;
    }

    try {
      const newConfig: ABTestConfig = {
        id: `test-${Date.now()}`,
        testName: formData.testName,
        status: ABTestStatus.ACTIVE,
        variants,
        testDuration: formData.testDuration,
        startedAt: new Date(),
      };

      await onTestUpdate(newConfig);
      setTestConfig(newConfig);
      setShowForm(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : t('marketingPage.campaigns.abTest.errors.createFailed'));
    }
  };

  const handleApplyWinner = async (variantId: string) => {
    if (!window.confirm(t('marketingPage.campaigns.abTest.confirmApply'))) {
      return;
    }

    try {
      await CampaignAnalyticsService.applyABTestWinner(campaign.id, variantId);
      // Reload test results
      await loadTestResults();
    } catch (error) {
      setError(error instanceof Error ? error.message : t('marketingPage.campaigns.abTest.errors.applyFailed'));
    }
  };

  if (loading) {
    return <div className={styles.loading}>{t('marketingPage.campaigns.abTest.loading')}</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>{t('marketingPage.campaigns.abTest.title')}</h3>
        {testConfig?.status === ABTestStatus.COMPLETED && testConfig.winner && (
          <div className={styles.winnerBadge}>
            <TrendingUp className={styles.icon} />
            {t('marketingPage.campaigns.abTest.winnerBadge', {
              improvement: testConfig.winner.improvement.toFixed(1),
            })}
          </div>
        )}
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {testConfig && testConfig.status !== ABTestStatus.COMPLETED ? (
        <div className={styles.activeTest}>
          <div className={styles.testInfo}>
            <h4>{testConfig.testName}</h4>
            <p>{t('status')}: <span className={styles[testConfig.status.toLowerCase()]}>
              {testConfig.status}
            </span></p>
            <p>{t('marketingPage.campaigns.abTest.duration', { hours: testConfig.testDuration })}</p>
            {testConfig.startedAt && (
              <p>{t('marketingPage.campaigns.abTest.started')} {new Date(testConfig.startedAt).toLocaleString()}</p>
            )}
          </div>

          <div className={styles.variantsGrid}>
            {testConfig.variants.map(variant => {
              const winRate = variant.metrics?.conversionRate || 0;
              const isWinner = testConfig.winner?.variantId === variant.id;

              return (
                <div key={variant.id} className={`${styles.variantCard} ${isWinner ? styles.winner : ''}`}>
                  <div className={styles.variantHeader}>
                    <h5>{variant.name}</h5>
                    {variant.isControl && <span className={styles.control}>{t('marketingPage.campaigns.abTest.control')}</span>}
                    {isWinner && <span className={styles.winnerLabel}>{t('marketingPage.campaigns.abTest.winner')}</span>}
                  </div>

                  <div className={styles.metrics}>
                    <div className={styles.metric}>
                      <span>{t('marketingPage.campaigns.abTest.distribution')}</span>
                      <p>{variant.percentage}%</p>
                    </div>
                    <div className={styles.metric}>
                      <span>{t('sent')}</span>
                      <p>{variant.metrics?.sent.toLocaleString() || 0}</p>
                    </div>
                    <div className={styles.metric}>
                      <span>{t('conversionRate')}</span>
                      <p>{winRate.toFixed(2)}%</p>
                    </div>
                  </div>

                  {testConfig.status === ABTestStatus.COMPLETED && !isWinner && (
                    <button
                      className={styles.applyBtn}
                      onClick={() => handleApplyWinner(variant.id)}
                    >
                      {t('marketingPage.campaigns.abTest.applyVariant')}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : testConfig && testConfig.status === ABTestStatus.COMPLETED ? (
        <div className={styles.completedTest}>
          <div className={styles.resultsSummary}>
            <h4>{t('marketingPage.campaigns.abTest.testResults')}</h4>
            <p className={styles.testName}>{testConfig.testName}</p>

            {testConfig.winner ? (
              <div className={styles.winnerInfo}>
                <Check className={styles.checkIcon} />
                <div>
                  <p className={styles.winnerName}>
                    {testConfig.variants.find(v => v.id === testConfig.winner?.variantId)?.name}
                  </p>
                  <p className={styles.improvement}>
                    {t('marketingPage.campaigns.abTest.improvement', {
                      improvement: testConfig.winner.improvement.toFixed(1),
                    })}
                  </p>
                  {testConfig.confidence && (
                    <p className={styles.confidence}>
                      {t('marketingPage.campaigns.abTest.confidence', {
                        confidence: testConfig.confidence.toFixed(0),
                      })}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className={styles.inconclusive}>
                <IconX className={styles.xIcon} />
                <p>{t('marketingPage.campaigns.abTest.inconclusive')}</p>
              </div>
            )}
          </div>

          <div className={styles.variantsGrid}>
            {testConfig.variants.map(variant => (
              <div
                key={variant.id}
                className={`${styles.variantCard} ${
                  testConfig.winner?.variantId === variant.id ? styles.winner : ''
                }`}
              >
                <div className={styles.variantHeader}>
                  <h5>{variant.name}</h5>
                  {variant.isControl && <span className={styles.control}>{t('marketingPage.campaigns.abTest.control')}</span>}
                  {testConfig.winner?.variantId === variant.id && (
                    <span className={styles.winnerLabel}>{t('marketingPage.campaigns.abTest.winner')}</span>
                  )}
                </div>

                <div className={styles.metrics}>
                  <div className={styles.metric}>
                    <span>{t('sent')}</span>
                    <p>{variant.metrics?.sent.toLocaleString()}</p>
                  </div>
                  <div className={styles.metric}>
                    <span>{t('marketingPage.common.delivered')}</span>
                    <p>{variant.metrics?.delivered.toLocaleString()}</p>
                  </div>
                  <div className={styles.metric}>
                    <span>{t('marketingPage.common.clicked')}</span>
                    <p>{(variant.metrics?.clicked ?? 0).toLocaleString()}</p>
                  </div>
                  <div className={styles.metric}>
                    <span>{t('marketingPage.common.converted')}</span>
                    <p>{variant.metrics?.converted.toLocaleString()}</p>
                  </div>
                  <div className={styles.metric}>
                    <span>{t('conversionRate')}</span>
                    <p>{variant.metrics?.conversionRate.toFixed(2)}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={styles.noTest}>
          <p>{t('marketingPage.campaigns.abTest.noTest')}</p>
          {!showForm ? (
            <button className={styles.createBtn} onClick={() => setShowForm(true)}>
              <Plus className={styles.icon} />
              {t('marketingPage.campaigns.abTest.createTest')}
            </button>
          ) : (
            <form onSubmit={handleCreateTest} className={styles.testForm}>
              <div className={styles.formGroup}>
                <label>{t('marketingPage.campaigns.abTest.testName')}</label>
                <input
                  type="text"
                  value={formData.testName}
                  onChange={e => setFormData({ ...formData, testName: e.target.value })}
                  placeholder={t('marketingPage.campaigns.abTest.testNamePlaceholder')}
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>{t('marketingPage.campaigns.abTest.testDuration')}</label>
                <input
                  type="number"
                  min="1"
                  value={formData.testDuration}
                  onChange={e => setFormData({ ...formData, testDuration: parseInt(e.target.value) })}
                  className={styles.input}
                />
              </div>

              <div className={styles.variantsSection}>
                <h4>{t('marketingPage.campaigns.abTest.testVariants')}</h4>
                <div className={styles.variantsList}>
                  {variants.map(variant => (
                    <div key={variant.id} className={styles.variantForm}>
                      <input
                        type="text"
                        value={variant.name}
                        onChange={e => handleVariantChange(variant.id, 'name', e.target.value)}
                        placeholder={t('variantName')}
                        className={styles.input}
                      />
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={variant.percentage}
                        onChange={e => handleVariantChange(variant.id, 'percentage', parseInt(e.target.value))}
                        placeholder={t('marketingPage.campaigns.abTest.trafficPlaceholder')}
                        className={styles.input}
                      />
                      <button
                        type="button"
                        className={styles.removeBtn}
                        onClick={() => handleRemoveVariant(variant.id)}
                        disabled={variants.length <= 2}
                      >
                        <Trash2 className={styles.icon} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.addVariantBtn}
                  onClick={handleAddVariant}
                >
                  <Plus className={styles.icon} />
                  {t('marketingPage.campaigns.abTest.addVariant')}
                </button>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => setShowForm(false)}
                >
                  {t('cancel')}
                </button>
                <button type="submit" className={styles.submitBtn} disabled={isLoading}>
                  {isLoading ? t('marketingPage.campaigns.abTest.creating') : t('marketingPage.campaigns.abTest.createTestSubmit')}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
