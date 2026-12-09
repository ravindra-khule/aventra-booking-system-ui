/**
 * Itinerary Day Builder - Edit and manage activities for a single day
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ItineraryDayDetails, Activity, Meal, Accommodation, Transportation } from '../../types/itinerary.types';
import { Button } from '../../../../shared/components/ui';
import {
  Plus, Save, X, Clock, MapPin, Users, AlertCircle,
  ChevronDown
} from 'lucide-react';
import { ActivityForm } from './ActivityForm';
import { MealForm } from './MealForm';
import { AccommodationForm } from './AccommodationForm';
import { TransportationForm } from './TransportationForm';
import { GalleryManager } from './GalleryManager';
import styles from './ItineraryDayBuilder.module.css';

interface ItineraryDayBuilderProps {
  day: ItineraryDayDetails;
  onSave: (day: ItineraryDayDetails) => void;
  onCancel: () => void;
}

type Section = 'info' | 'activities' | 'meals' | 'accommodation' | 'transportation' | 'gallery';

export const ItineraryDayBuilder: React.FC<ItineraryDayBuilderProps> = ({
  day,
  onSave,
  onCancel
}) => {
  const { t } = useTranslation('admin');
  const [editingDay, setEditingDay] = useState<ItineraryDayDetails>(day);
  const [expandedSections, setExpandedSections] = useState<Set<Section>>(
    new Set(['info', 'activities'])
  );
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [showMealForm, setShowMealForm] = useState(false);
  const [editingMealId, setEditingMealId] = useState<string | null>(null);
  const [showAccommodationForm, setShowAccommodationForm] = useState(false);
  const [showTransportationForm, setShowTransportationForm] = useState(false);
  const [editingTransportId, setEditingTransportId] = useState<string | null>(null);
  const [showGalleryManager, setShowGalleryManager] = useState(false);

  const toggleSection = (section: Section) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  };

  // Activity handlers
  const handleAddActivity = (activity: Activity) => {
    setEditingDay(prev => ({
      ...prev,
      activities: [...prev.activities, activity]
    }));
    setShowActivityForm(false);
  };

  const handleEditActivity = (activity: Activity) => {
    setEditingDay(prev => ({
      ...prev,
      activities: prev.activities.map(a => a.id === activity.id ? activity : a)
    }));
    setEditingActivityId(null);
  };

  const handleDeleteActivity = (activityId: string) => {
    setEditingDay(prev => ({
      ...prev,
      activities: prev.activities.filter(a => a.id !== activityId)
    }));
  };

  // Meal handlers
  const handleAddMeal = (meal: Meal) => {
    setEditingDay(prev => ({
      ...prev,
      meals: [...prev.meals, meal]
    }));
    setShowMealForm(false);
  };

  const handleEditMeal = (meal: Meal) => {
    setEditingDay(prev => ({
      ...prev,
      meals: prev.meals.map(m => m.id === meal.id ? meal : m)
    }));
    setEditingMealId(null);
  };

  const handleDeleteMeal = (mealId: string) => {
    setEditingDay(prev => ({
      ...prev,
      meals: prev.meals.filter(m => m.id !== mealId)
    }));
  };

  // Accommodation handlers
  const handleSaveAccommodation = (accommodation: Accommodation) => {
    setEditingDay(prev => ({
      ...prev,
      accommodation
    }));
    setShowAccommodationForm(false);
  };

  const handleDeleteAccommodation = () => {
    setEditingDay(prev => ({
      ...prev,
      accommodation: undefined
    }));
  };

  // Transportation handlers
  const handleAddTransportation = (transport: Transportation) => {
    setEditingDay(prev => ({
      ...prev,
      transportation: [...prev.transportation, transport]
    }));
    setShowTransportationForm(false);
  };

  const handleEditTransportation = (transport: Transportation) => {
    setEditingDay(prev => ({
      ...prev,
      transportation: prev.transportation.map(t => t.id === transport.id ? transport : t)
    }));
    setEditingTransportId(null);
  };

  const handleDeleteTransportation = (transportId: string) => {
    setEditingDay(prev => ({
      ...prev,
      transportation: prev.transportation.filter(t => t.id !== transportId)
    }));
  };

  // Gallery handlers
  const handleSaveGallery = (images: any[]) => {
    setEditingDay(prev => ({
      ...prev,
      galleryImages: images
    }));
    setShowGalleryManager(false);
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.builderHeader}>
        <h3>{t('toursDetail.itinerary.day.editTitle', { number: editingDay.day })}</h3>
        <div className={styles.buttons}>
          <Button onClick={onCancel} variant="secondary-dark" size="sm" icon={<X className="h-4 w-4" />}>
            {t('cancel')}
          </Button>
          <Button onClick={() => onSave(editingDay)} variant="primary" size="sm" icon={<Save className="h-4 w-4" />}>
            {t('toursDetail.itinerary.day.saveDay')}
          </Button>
        </div>
      </div>

      <div className={styles.content}>
        {/* Day Info Section */}
        <section className={styles.section}>
          <button
            className={styles.sectionHeader}
            onClick={() => toggleSection('info')}
          >
            <span>{t('toursDetail.itinerary.day.info')}</span>
            <ChevronDown
              className={`h-5 w-5 ${expandedSections.has('info') ? styles.expanded : ''}`}
            />
          </button>

          {expandedSections.has('info') && (
            <div className={styles.sectionContent}>
              <div className={styles.formGroup}>
                <label>{t('toursDetail.itinerary.day.dayTitle')}</label>
                <input
                  type="text"
                  value={editingDay.title}
                  onChange={(e) => setEditingDay(prev => ({ ...prev, title: e.target.value }))}
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>{t('toursDetail.itinerary.labels.description')}</label>
                <textarea
                  value={editingDay.description}
                  onChange={(e) => setEditingDay(prev => ({ ...prev, description: e.target.value }))}
                  className={styles.textarea}
                  rows={3}
                />
              </div>

              <div className={styles.formGroup}>
                <label>{t('toursDetail.itinerary.day.highlightText')}</label>
                <textarea
                  value={editingDay.highlightText || ''}
                  onChange={(e) => setEditingDay(prev => ({ ...prev, highlightText: e.target.value }))}
                  className={styles.textarea}
                  rows={2}
                  placeholder={t('toursDetail.itinerary.day.highlightPlaceholder')}
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>{t('toursDetail.itinerary.day.distance')}</label>
                  <input
                    type="text"
                    value={editingDay.distance || ''}
                    onChange={(e) => setEditingDay(prev => ({ ...prev, distance: e.target.value }))}
                    className={styles.input}
                    placeholder={t('toursDetail.itinerary.day.distancePlaceholder')}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>{t('toursDetail.itinerary.day.elevation')}</label>
                  <input
                    type="text"
                    value={editingDay.elevation || ''}
                    onChange={(e) => setEditingDay(prev => ({ ...prev, elevation: e.target.value }))}
                    className={styles.input}
                    placeholder={t('toursDetail.itinerary.day.elevationPlaceholder')}
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Activities Section */}
        <section className={styles.section}>
          <button
            className={styles.sectionHeader}
            onClick={() => toggleSection('activities')}
          >
            <span>{t('toursDetail.itinerary.counts.activities', { count: editingDay.activities.length })}</span>
            <ChevronDown
              className={`h-5 w-5 ${expandedSections.has('activities') ? styles.expanded : ''}`}
            />
          </button>

          {expandedSections.has('activities') && (
            <div className={styles.sectionContent}>
              {showActivityForm || editingActivityId ? (
                <ActivityForm
                  day={editingDay}
                  activity={editingActivityId ? editingDay.activities.find(a => a.id === editingActivityId) : undefined}
                  onSave={editingActivityId ? handleEditActivity : handleAddActivity}
                  onCancel={() => {
                    setShowActivityForm(false);
                    setEditingActivityId(null);
                  }}
                />
              ) : (
                <>
                  {editingDay.activities.length === 0 ? (
                    <p className={styles.empty}>{t('toursDetail.itinerary.day.noActivities')}</p>
                  ) : (
                    <div className={styles.itemsList}>
                      {editingDay.activities
                        .sort((a, b) => {
                          const timeA = parseInt(a.startTime.replace(':', ''));
                          const timeB = parseInt(b.startTime.replace(':', ''));
                          return timeA - timeB;
                        })
                        .map((activity) => (
                          <div key={activity.id} className={styles.listItem}>
                            <div className={styles.listItemContent}>
                              <div className={styles.listItemTime}>{activity.startTime} - {activity.endTime}</div>
                              <div>
                                <div className={styles.listItemName}>{activity.name}</div>
                                {activity.location && (
                                  <div className={styles.listItemMeta}>
                                    <MapPin className="h-3 w-3" />
                                    {activity.location}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className={styles.listItemActions}>
                              <button
                                onClick={() => setEditingActivityId(activity.id)}
                                className={styles.editBtn}
                              >
                                ✏️
                              </button>
                              <button
                                onClick={() => handleDeleteActivity(activity.id)}
                                className={styles.deleteBtn}
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}

                  <Button
                    onClick={() => setShowActivityForm(true)}
                    variant="secondary-dark"
                    size="sm"
                    icon={<Plus className="h-4 w-4" />}
                    className={styles.addButton}
                  >
                    {t('toursDetail.itinerary.day.addActivity')}
                  </Button>
                </>
              )}
            </div>
          )}
        </section>

        {/* Meals Section */}
        <section className={styles.section}>
          <button
            className={styles.sectionHeader}
            onClick={() => toggleSection('meals')}
          >
            <span>{t('toursDetail.itinerary.counts.meals', { count: editingDay.meals.length })}</span>
            <ChevronDown
              className={`h-5 w-5 ${expandedSections.has('meals') ? styles.expanded : ''}`}
            />
          </button>

          {expandedSections.has('meals') && (
            <div className={styles.sectionContent}>
              {showMealForm || editingMealId ? (
                <MealForm
                  meal={editingMealId ? editingDay.meals.find(m => m.id === editingMealId) : undefined}
                  onSave={editingMealId ? handleEditMeal : handleAddMeal}
                  onCancel={() => {
                    setShowMealForm(false);
                    setEditingMealId(null);
                  }}
                />
              ) : (
                <>
                  {editingDay.meals.length === 0 ? (
                    <p className={styles.empty}>{t('toursDetail.itinerary.day.noMeals')}</p>
                  ) : (
                    <div className={styles.itemsList}>
                      {editingDay.meals.map((meal) => (
                        <div key={meal.id} className={styles.listItem}>
                          <div className={styles.listItemContent}>
                            <span className={styles.mealType}>{t(`toursDetail.itinerary.mealTypes.${meal.type}`, { defaultValue: meal.type })}</span>
                            <div>
                              <div className={styles.listItemName}>{meal.name}</div>
                              {meal.restaurant && (
                                <div className={styles.listItemMeta}>{meal.restaurant}</div>
                              )}
                            </div>
                          </div>
                          <div className={styles.listItemActions}>
                            <button
                              onClick={() => setEditingMealId(meal.id)}
                              className={styles.editBtn}
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDeleteMeal(meal.id)}
                              className={styles.deleteBtn}
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <Button
                    onClick={() => setShowMealForm(true)}
                    variant="secondary-dark"
                    size="sm"
                    icon={<Plus className="h-4 w-4" />}
                    className={styles.addButton}
                  >
                    {t('toursDetail.itinerary.day.addMeal')}
                  </Button>
                </>
              )}
            </div>
          )}
        </section>

        {/* Accommodation Section */}
        <section className={styles.section}>
          <button
            className={styles.sectionHeader}
            onClick={() => toggleSection('accommodation')}
          >
            <span>{t('toursDetail.itinerary.sections.accommodation')}</span>
            <ChevronDown
              className={`h-5 w-5 ${expandedSections.has('accommodation') ? styles.expanded : ''}`}
            />
          </button>

          {expandedSections.has('accommodation') && (
            <div className={styles.sectionContent}>
              {showAccommodationForm ? (
                <AccommodationForm
                  accommodation={editingDay.accommodation}
                  onSave={handleSaveAccommodation}
                  onCancel={() => setShowAccommodationForm(false)}
                />
              ) : (
                <>
                  {editingDay.accommodation ? (
                    <div className={styles.accommodationDisplay}>
                      <h4>{editingDay.accommodation.name}</h4>
                      <p className={styles.type}>{t(`toursDetail.itinerary.accommodationTypes.${editingDay.accommodation.type}`, { defaultValue: editingDay.accommodation.type })}</p>
                      <p>{editingDay.accommodation.location}</p>
                      <div className={styles.buttonGroup}>
                        <button
                          onClick={() => setShowAccommodationForm(true)}
                          className={styles.editBtn}
                        >
                          {t('edit')}
                        </button>
                        <button
                          onClick={handleDeleteAccommodation}
                          className={styles.deleteBtn}
                        >
                          {t('delete')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className={styles.empty}>{t('toursDetail.itinerary.day.noAccommodation')}</p>
                  )}

                  {!editingDay.accommodation && (
                    <Button
                      onClick={() => setShowAccommodationForm(true)}
                      variant="secondary-dark"
                      size="sm"
                      icon={<Plus className="h-4 w-4" />}
                      className={styles.addButton}
                    >
                      {t('toursDetail.itinerary.day.addAccommodation')}
                    </Button>
                  )}
                </>
              )}
            </div>
          )}
        </section>

        {/* Transportation Section */}
        <section className={styles.section}>
          <button
            className={styles.sectionHeader}
            onClick={() => toggleSection('transportation')}
          >
            <span>{t('toursDetail.itinerary.counts.transportation', { count: editingDay.transportation.length })}</span>
            <ChevronDown
              className={`h-5 w-5 ${expandedSections.has('transportation') ? styles.expanded : ''}`}
            />
          </button>

          {expandedSections.has('transportation') && (
            <div className={styles.sectionContent}>
              {showTransportationForm || editingTransportId ? (
                <TransportationForm
                  transport={editingTransportId ? editingDay.transportation.find(t => t.id === editingTransportId) : undefined}
                  onSave={editingTransportId ? handleEditTransportation : handleAddTransportation}
                  onCancel={() => {
                    setShowTransportationForm(false);
                    setEditingTransportId(null);
                  }}
                />
              ) : (
                <>
                  {editingDay.transportation.length === 0 ? (
                    <p className={styles.empty}>{t('toursDetail.itinerary.day.noTransportation')}</p>
                  ) : (
                    <div className={styles.itemsList}>
                      {editingDay.transportation.map((transport) => (
                        <div key={transport.id} className={styles.listItem}>
                          <div className={styles.listItemContent}>
                            <span className={styles.transportType}>{t(`toursDetail.itinerary.transportTypes.${transport.type}`, { defaultValue: transport.type })}</span>
                            <div>
                              <div className={styles.listItemName}>{transport.description}</div>
                              <div className={styles.listItemMeta}>
                                {transport.departureLocation} → {transport.arrivalLocation}
                              </div>
                            </div>
                          </div>
                          <div className={styles.listItemActions}>
                            <button
                              onClick={() => setEditingTransportId(transport.id)}
                              className={styles.editBtn}
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDeleteTransportation(transport.id)}
                              className={styles.deleteBtn}
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <Button
                    onClick={() => setShowTransportationForm(true)}
                    variant="secondary-dark"
                    size="sm"
                    icon={<Plus className="h-4 w-4" />}
                    className={styles.addButton}
                  >
                    {t('toursDetail.itinerary.day.addTransportation')}
                  </Button>
                </>
              )}
            </div>
          )}
        </section>

        {/* Gallery Section */}
        <section className={styles.section}>
          <button
            className={styles.sectionHeader}
            onClick={() => toggleSection('gallery')}
          >
            <span>{t('toursDetail.itinerary.counts.photos', { count: editingDay.galleryImages.length })}</span>
            <ChevronDown
              className={`h-5 w-5 ${expandedSections.has('gallery') ? styles.expanded : ''}`}
            />
          </button>

          {expandedSections.has('gallery') && (
            <div className={styles.sectionContent}>
              {showGalleryManager ? (
                <GalleryManager
                  images={editingDay.galleryImages}
                  onSave={handleSaveGallery}
                  onCancel={() => setShowGalleryManager(false)}
                />
              ) : (
                <>
                  {editingDay.galleryImages.length === 0 ? (
                    <p className={styles.empty}>{t('toursDetail.itinerary.day.noPhotosYet')}</p>
                  ) : (
                    <div className={styles.gallery}>
                      {editingDay.galleryImages.map((image) => (
                        <div key={image.id} className={styles.galleryItem}>
                          <img src={image.url} alt={image.alt} />
                        </div>
                      ))}
                    </div>
                  )}

                  <Button
                    onClick={() => setShowGalleryManager(true)}
                    variant="secondary-dark"
                    size="sm"
                    icon={<Plus className="h-4 w-4" />}
                    className={styles.addButton}
                  >
                    {t('toursDetail.itinerary.day.manageGallery')}
                  </Button>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
