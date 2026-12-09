import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ItineraryBuilder } from '../../../src/features/tours/components';
import { Button } from '../../../src/shared/components/ui';
import { Plus, ArrowLeft } from 'lucide-react';
import styles from './Itineraries.module.css';

export const Itineraries: React.FC = () => {
  const { t } = useTranslation('admin');
  const [showBuilder, setShowBuilder] = useState(false);

  // Mock tour data - replace with real data from props
  const mockTour = {
    id: '1',
    title: 'Thailand Adventure',
    durationDays: 7
  };

  if (showBuilder) {
    return (
      <ItineraryBuilder
        tourId={mockTour.id}
        tourTitle={mockTour.title}
        durationDays={mockTour.durationDays}
        onBack={() => setShowBuilder(false)}
        onSave={(itinerary) => {
          console.log('Itinerary saved:', itinerary);
          setShowBuilder(false);
        }}
      />
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{t('itineraries')}</h1>
          <p className={styles.subtitle}>{t('toursDetail.itinerary.subtitle')}</p>
        </div>
        <Button
          onClick={() => setShowBuilder(true)}
          variant="primary"
          size="lg"
          icon={<Plus className="h-5 w-5" />}
        >
          {t('toursDetail.itinerary.createNew')}
        </Button>
      </div>

      <div className={styles.features}>
        <h2>{t('toursDetail.itinerary.featuresTitle')}</h2>
        <div className={styles.featureGrid}>
          <div className={styles.featureCard}>
            <h3>📅 {t('toursDetail.itinerary.features.dragDrop')}</h3>
            <p>{t('toursDetail.itinerary.features.dragDropDesc')}</p>
          </div>
          <div className={styles.featureCard}>
            <h3>📍 {t('toursDetail.itinerary.features.dayPlanning')}</h3>
            <p>{t('toursDetail.itinerary.features.dayPlanningDesc')}</p>
          </div>
          <div className={styles.featureCard}>
            <h3>⏰ {t('toursDetail.itinerary.features.timeScheduling')}</h3>
            <p>{t('toursDetail.itinerary.features.timeSchedulingDesc')}</p>
          </div>
          <div className={styles.featureCard}>
            <h3>🗺️ {t('toursDetail.itinerary.features.locationMapping')}</h3>
            <p>{t('toursDetail.itinerary.features.locationMappingDesc')}</p>
          </div>
          <div className={styles.featureCard}>
            <h3>📸 {t('toursDetail.itinerary.features.photoGalleries')}</h3>
            <p>{t('toursDetail.itinerary.features.photoGalleriesDesc')}</p>
          </div>
          <div className={styles.featureCard}>
            <h3>🍽️ {t('toursDetail.itinerary.features.mealsAccommodation')}</h3>
            <p>{t('toursDetail.itinerary.features.mealsAccommodationDesc')}</p>
          </div>
          <div className={styles.featureCard}>
            <h3>🚗 {t('toursDetail.itinerary.features.transportationInfo')}</h3>
            <p>{t('toursDetail.itinerary.features.transportationInfoDesc')}</p>
          </div>
          <div className={styles.featureCard}>
            <h3>📄 {t('toursDetail.itinerary.features.pdfGeneration')}</h3>
            <p>{t('toursDetail.itinerary.features.pdfGenerationDesc')}</p>
          </div>
          <div className={styles.featureCard}>
            <h3>🔗 {t('toursDetail.itinerary.features.sharing')}</h3>
            <p>{t('toursDetail.itinerary.features.sharingDesc')}</p>
          </div>
        </div>
      </div>

      <div className={styles.emptyState}>
        <p>{t('toursDetail.itinerary.emptyState')}</p>
      </div>
    </div>
  );
};
