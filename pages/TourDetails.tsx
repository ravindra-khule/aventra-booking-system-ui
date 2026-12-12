import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tour } from '../types';
import { TourService } from '../services/api';
import { useTranslation } from 'react-i18next';
import { WaitlistForm } from '../components/WaitlistForm';
import { ArrowLeft, Check, Calendar, Users, Shield, AlertCircle, UserRound } from 'lucide-react';
import { Button, Badge, Card } from '../src/shared/components/ui';
import { formatCurrency, formatDate } from '../src/shared/utils';
import { useCurrency } from '../src/shared/hooks';

export const TourDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const currency = useCurrency();
  const [tour, setTour] = useState<Tour | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [showWaitlistForm, setShowWaitlistForm] = useState(false);

  useEffect(() => {
    const fetchTour = async () => {
      if (id) {
        const data = await TourService.getById(id);
        setTour(data);
      }
      setLoading(false);
    };
    fetchTour();
  }, [id]);

  // Set SEO meta tags from tour data
  useEffect(() => {
    if (!tour) return;

    const previousTitle = document.title;
    document.title = tour.seoTitle || tour.title || previousTitle;

    const setMeta = (name: string, content?: string) => {
      if (!content) return;
      let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    setMeta('description', tour.seoDescription || tour.shortDescription);
    setMeta('keywords', (tour.seoKeywords || []).join(', '));

    return () => {
      document.title = previousTitle;
    };
  }, [tour]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">{t('common:loading')}</div>;
  if (!tour) return <div className="min-h-screen flex items-center justify-center">{t('tourDetails:tourNotFound')}</div>;

  const isFullyBooked = tour.availableSpots === 0;

  return (
    <div className="min-h-screen">
      {showWaitlistForm && <WaitlistForm tour={tour} onClose={() => setShowWaitlistForm(false)} />}
      {/* Hero Image */}
      <div className="relative h-[400px]">
        <img 
          src={tour.imageUrl} 
          alt={tour.title} 
          className="w-full h-full object-cover"
          onError={(e) => {
            const img = e.currentTarget;
            img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="600"%3E%3Crect fill="%23ddd" width="800" height="600"/%3E%3Ctext x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="24" font-family="sans-serif" fill="%23666"%3ETour Image%3C/text%3E%3C/svg%3E';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <button
          onClick={() => navigate(-1)} 
          className="absolute top-6 left-6 backdrop-blur-md !p-2 rounded-full"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)', color: '#fff' }}
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <div className="absolute bottom-0 left-0 right-0 p-8 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <Badge variant="info" size="md" className="mb-2">
                {tour.difficulty} {t('home:level')}
              </Badge>
              <h1 className="text-3xl md:text-4xl font-bold text-white">{tour.title}</h1>
              <div className="flex items-center mt-2 space-x-4" style={{ color: '#e5e7eb' }}>
                <span className="flex items-center"><Calendar className="h-4 w-4 mr-1"/> {tour.durationDays} {t('home:days')}</span>
                <span className="flex items-center"><Users className="h-4 w-4 mr-1"/> {t('tourDetails:maxPeople')}</span>
              </div>
            </div>
            <div className="text-white md:text-right">
              <p className="text-sm opacity-90">{t('tourDetails:startingFrom')}</p>
              <p className="text-3xl font-bold">{formatCurrency(tour.price, currency)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--color-text-primary)' }}>{t('tourDetails:about')}</h2>
            <p className="leading-relaxed text-lg" style={{ color: 'var(--color-text-muted)' }}>{tour.description}</p>
          </section>

          <section>
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-text-primary)' }}>{t('tourDetails:highlights')}</h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <li key={i} className="flex items-center" style={{ color: 'var(--color-text-body)' }}>
                  <Check className="h-5 w-5 mr-2" style={{ color: '#16a34a' }} />
                  <span>{t('tourDetails:guideIncluded')}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-text-primary)' }}>{t('tourDetails:itinerary')}</h3>
            <div className="border-l-2 pl-8 space-y-8" style={{ borderColor: 'rgb(var(--brand-primary-rgb, 255 27 0) / 0.25)' }}>
               {/* Mock Itinerary */}
               {[1, 2, 3].map((day) => (
                 <div key={day} className="relative">
                   <div className="absolute -left-[41px] p-1.5 rounded-full border-4" style={{ backgroundColor: 'rgb(var(--brand-primary-rgb, 255 27 0) / 0.15)', borderColor: 'var(--color-surface)' }}>
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--color-primary)' }}></div>
                   </div>
                   <h4 className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{t('tourDetails:day')} {day}</h4>
                   <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>Hiking through the valley, setting up camp, and dinner by the fire.</p>
                 </div>
               ))}
            </div>
          </section>

          {tour.guide && (
            <section>
              <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-text-primary)' }}>{t('tourDetails:meetYourGuide')}</h3>
              <div className="flex items-start gap-4 rounded-xl border p-5" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
                {tour.guide.photoUrl ? (
                  <img src={tour.guide.photoUrl} alt={tour.guide.name} className="w-20 h-20 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-20 h-20 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'rgb(var(--brand-primary-rgb, 255 27 0) / 0.12)' }}>
                    <UserRound className="w-9 h-9" style={{ color: 'var(--color-primary)' }} />
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-lg" style={{ color: 'var(--color-text-primary)' }}>{tour.guide.name}</h4>
                  {tour.guide.title && (
                    <p className="text-sm font-medium mb-1" style={{ color: 'var(--color-primary)' }}>{tour.guide.title}</p>
                  )}
                  {tour.guide.languages && tour.guide.languages.length > 0 && (
                    <p className="text-xs mb-2" style={{ color: 'var(--color-text-muted)' }}>
                      {t('tourDetails:languages')}: {tour.guide.languages.join(', ')}
                    </p>
                  )}
                  {tour.guide.bio && (
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{tour.guide.bio}</p>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Sidebar / Booking Card */}
        <div className="lg:col-span-1">
          <Card shadow="lg" className="sticky top-24">
            <h3 className="text-xl font-bold mb-6" style={{ color: 'var(--color-text-primary)' }}>{t('tourDetails:bookCardTitle')}</h3>
            
            <div className="space-y-4 mb-6">
               <div className={`p-4 rounded-lg border ${isFullyBooked ? 'bg-orange-50 border-orange-200' : 'bg-gray-50 border-gray-200'}`}>
                 <p className="text-sm mb-1 text-gray-500">{t('tourDetails:nextDeparture')}</p>
                 <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-900">{formatDate(tour.nextDate)}</span>
                    {isFullyBooked ? (
                      <Badge variant="warning" size="sm" className="uppercase">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        {t('tourDetails:fullyBooked')}
                      </Badge>
                    ) : (
                      <Badge variant="success" size="sm">{tour.availableSpots} {t('home:spotsLeft')}</Badge>
                    )}
                 </div>
               </div>
            </div>

            {isFullyBooked ? (
              <>
                <div className="border rounded-lg p-4 mb-4 bg-orange-50 border-orange-200">
                  <p className="text-sm text-orange-800">
                    <strong>{t('tourDetails:fullyBookedInfo')}</strong> {t('tourDetails:joinWaitlistInfo')}
                  </p>
                </div>
                <Button 
                  onClick={() => setShowWaitlistForm(true)}
                  variant="primary"
                  size="lg"
                  fullWidth
                >
                  {t('tourDetails:joinWaitlist')}
                </Button>
              </>
            ) : (
              <Button 
                onClick={() => navigate(`/book/${tour.id}`)}
                variant="primary"
                size="lg"
                fullWidth
              >
                {t('tourDetails:bookNow')}
              </Button>
            )}

            <div className="mt-6 space-y-3">
              <div className="flex items-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
                <Shield className="h-4 w-4 mr-2" style={{ color: 'var(--color-text-muted)' }} />
                <span>{t('tourDetails:securePayment')}</span>
              </div>
              <div className="flex items-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
                <Check className="h-4 w-4 mr-2" style={{ color: 'var(--color-text-muted)' }} />
                <span>{t('tourDetails:freeCancel')}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
