import React, { useEffect, useMemo, useState } from 'react';
import { Tour } from '../types';
import { TourService } from '../services/api';
import { TeamMember } from '../src/features/people/types/people.types';
import { TeamService } from '../src/features/people/services/team.service';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, Calendar, Clock, ArrowRight, Loader2, Search, X, UserRound } from 'lucide-react';
import { Button, Badge, Card } from '../src/shared/components/ui';
import { Pagination } from '../src/shared/components/Pagination';
import { formatCurrency, formatDate } from '../src/shared/utils';
import { useCurrency, usePagination } from '../src/shared/hooks';

export const Home = () => {
  const { t, i18n } = useTranslation();
  const currency = useCurrency();
  const [tours, setTours] = useState<Tour[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [destination, setDestination] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [difficulty, setDifficulty] = useState('');

  useEffect(() => {
    const fetchTours = async () => {
      try {
        const data = await TourService.getAll();
        setTours(data);
      } catch (err) {
        console.error("Failed to load tours", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTours();
    TeamService.getAll('active').then(setTeamMembers).catch(() => setTeamMembers([]));
  }, []);

  const scrollToTours = () => {
    const element = document.getElementById('tour-grid');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Filter option lists, derived from the loaded tours
  const destinations = useMemo(
    () => Array.from(new Set(tours.map(tour => tour.location).filter(Boolean))).sort(),
    [tours]
  );
  const years = useMemo(
    () => Array.from(new Set(
      tours
        .map(tour => new Date(tour.nextDate).getFullYear())
        .filter(y => !isNaN(y))
    )).sort(),
    [tours]
  );
  const difficulties = useMemo(
    () => Array.from(new Set(tours.map(tour => tour.difficulty).filter(Boolean))).sort(),
    [tours]
  );
  const monthNames = useMemo(() => {
    const lang = i18n.language?.startsWith('sv') ? 'sv' : 'en';
    return Array.from({ length: 12 }, (_, i) =>
      new Date(2000, i, 1).toLocaleString(lang, { month: 'long' })
    );
  }, [i18n.language]);

  const hasActiveFilters = !!(searchQuery || destination || year || month || difficulty);
  const clearFilters = () => {
    setSearchQuery('');
    setDestination('');
    setYear('');
    setMonth('');
    setDifficulty('');
  };

  const filteredTours = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tours.filter(tour => {
      if (q && !`${tour.title} ${tour.shortDescription} ${tour.location} ${tour.country}`
        .toLowerCase().includes(q)) return false;
      if (destination && tour.location !== destination) return false;
      if (difficulty && tour.difficulty !== difficulty) return false;
      const d = new Date(tour.nextDate);
      if (year && d.getFullYear() !== Number(year)) return false;
      if (month !== '' && d.getMonth() !== Number(month)) return false;
      return true;
    });
  }, [tours, searchQuery, destination, year, month, difficulty]);

  // Pagination over the filtered result set (resets to page 1 when filters change)
  const {
    paginatedItems: paginatedTours,
    currentPage,
    perPage,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    setCurrentPage,
    setPerPage,
  } = usePagination(filteredTours, {
    perPage: 6,
    resetDeps: [searchQuery, destination, year, month, difficulty],
  });

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <div className="relative h-[500px]" style={{ backgroundColor: '#000' }}>
        <img 
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop" 
          alt="Hero" 
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white px-4">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight">
              {t('home:heroTitle')}
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto" style={{ color: '#fff' }}>
              {t('home:heroSubtitle')}
            </p>
            <Button 
              onClick={scrollToTours}
              variant="primary"
              size="xl"
            >
              {t('home:exploreBtn')}
            </Button>
          </div>
        </div>
      </div>

      {/* Tour Grid */}
      <div id="tour-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold mb-8" style={{ color: 'var(--color-text-primary)' }}>{t('home:upcomingTitle')}</h2>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Search & Filter Panel */}
          <aside className="lg:w-72 flex-shrink-0">
            <div className="rounded-xl p-6 lg:sticky lg:top-24" style={{ backgroundColor: 'var(--color-primary)' }}>
              <h3 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
                <Search className="h-5 w-5" />
                {t('home:searchTitle')}
              </h3>

              <div className="space-y-4">
                <div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('home:searchPlaceholder')}
                    className="w-full px-4 py-2.5 rounded-lg border-0 text-sm text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5 uppercase tracking-wide">{t('home:destination')}</label>
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full pl-4 py-2.5 rounded-lg border-0 text-sm text-gray-900 bg-white"
                  >
                    <option value="">{t('home:allDestinations')}</option>
                    {destinations.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5 uppercase tracking-wide">{t('home:year')}</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full pl-4 py-2.5 rounded-lg border-0 text-sm text-gray-900 bg-white"
                  >
                    <option value="">{t('home:allYears')}</option>
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5 uppercase tracking-wide">{t('home:month')}</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full pl-4 py-2.5 rounded-lg border-0 text-sm text-gray-900 bg-white"
                  >
                    <option value="">{t('home:allMonths')}</option>
                    {monthNames.map((name, i) => (
                      <option key={i} value={i}>{name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5 uppercase tracking-wide">{t('home:difficulty')}</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full pl-4 py-2.5 rounded-lg border-0 text-sm text-gray-900 bg-white"
                  >
                    <option value="">{t('home:allDifficulties')}</option>
                    {difficulties.map(d => (
                      <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={scrollToTours}
                  className="w-full py-3 rounded-lg font-bold uppercase tracking-wide text-sm transition-colors bg-black text-white hover:bg-gray-900"
                >
                  {t('home:searchNow')}
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="w-full flex items-center justify-center gap-1.5 py-2 text-sm font-semibold text-white underline underline-offset-2 hover:opacity-80 transition-opacity"
                  >
                    <X className="h-4 w-4" />
                    {t('home:clearFilters')}
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="flex-1">
            {!loading && (
              <p className="text-sm mb-4" style={{ color: 'var(--color-text-muted)' }}>
                {t('home:toursFound', { count: filteredTours.length })}
              </p>
            )}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-10 w-10 animate-spin" style={{ color: 'var(--color-primary)' }} />
              </div>
            ) : filteredTours.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center rounded-xl border" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
                <Search className="h-10 w-10 mb-3" style={{ color: 'var(--color-text-muted)' }} />
                <p style={{ color: 'var(--color-text-muted)' }}>{t('home:noToursFound')}</p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-3 font-semibold"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {t('home:clearFilters')}
                  </button>
                )}
              </div>
            ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {paginatedTours.map((tour) => {
              const isFullyBooked = tour.availableSpots === 0;
              const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
                const img = e.currentTarget;
                img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="600"%3E%3Crect fill="%23ddd" width="800" height="600"/%3E%3Ctext x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="24" font-family="sans-serif" fill="%23666"%3ETour Image%3C/text%3E%3C/svg%3E';
              };
              return (
              <Card key={tour.id} padding="none" hover className="flex flex-col">
                <div className="relative h-48">
                  <img 
                    src={tour.imageUrl} 
                    alt={tour.title} 
                    className="w-full h-full object-cover" 
                    onError={handleImageError}
                  />
                  {isFullyBooked && (
                    <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                      <Badge variant="warning" size="lg" className="uppercase">
                        {t('home:fullyBooked')}
                      </Badge>
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <Badge variant="default" size="sm" className="uppercase tracking-wide" style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: '#000' }}>
                      {tour.difficulty}
                    </Badge>
                  </div>
                </div>
                
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>{tour.title}</h3>
                  </div>
                  <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>{tour.shortDescription}</p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
                      <MapPin className="h-4 w-4 mr-2" />
                      {tour.location}
                    </div>
                    <div className="flex items-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
                      <Calendar className="h-4 w-4 mr-2" />
                      {t('home:next')}: {formatDate(tour.nextDate)}
                    </div>
                    <div className="flex items-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
                      <Clock className="h-4 w-4 mr-2" />
                      {tour.durationDays} {t('home:days')}
                    </div>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <span className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>{formatCurrency(tour.price, currency)}</span>
                    </div>
                    <Link 
                      to={`/tour/${tour.id}`} 
                      className="inline-flex items-center font-semibold"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      {t('common:details')} <ArrowRight className="h-4 w-4 ml-1" />
                    </Link>
                  </div>
                </div>
              </Card>
              );
            })}
          </div>
            )}
            {!loading && filteredTours.length > 0 && (
              <Pagination
                className="mt-8 rounded-xl border border-gray-200"
                translationNamespace="common"
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                perPage={perPage}
                startIndex={startIndex}
                endIndex={endIndex}
                onPageChange={setCurrentPage}
                onPerPageChange={setPerPage}
                perPageOptions={[6, 9, 12, 24]}
              />
            )}
          </div>
        </div>
      </div>

      {/* Meet the Team */}
      {teamMembers.length > 0 && (
        <div className="py-16 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center" style={{ color: 'var(--color-text-primary)' }}>{t('home:meetTheTeam')}</h2>
            <p className="text-center mt-2 mb-12" style={{ color: 'var(--color-text-muted)' }}>{t('home:meetTheTeamSubtitle')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {teamMembers.map((member) => (
                <div key={member.id} className="rounded-xl border p-6 text-center" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt={member.name} className="w-24 h-24 rounded-full object-cover mx-auto mb-4" />
                  ) : (
                    <div className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: 'rgb(var(--brand-primary-rgb, 255 27 0) / 0.12)' }}>
                      <UserRound className="w-10 h-10" style={{ color: 'var(--color-primary)' }} />
                    </div>
                  )}
                  <h3 className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{member.name}</h3>
                  {member.role && (
                    <p className="text-sm font-medium" style={{ color: 'var(--color-primary)' }}>{member.role}</p>
                  )}
                  {member.bio && (
                    <p className="text-sm mt-2 line-clamp-3" style={{ color: 'var(--color-text-muted)' }}>{member.bio}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Trust Section */}
      <div className="py-16 border-t" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
         <div className="max-w-7xl mx-auto px-4 text-center">
            <h3 className="text-2xl font-bold mb-12" style={{ color: 'var(--color-text-primary)' }}>{t('home:trustedBy')}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60 grayscale">
               {/* Placeholders for logos */}
               <div className="h-12 rounded flex items-center justify-center font-bold" style={{ backgroundColor: 'var(--color-surface-hover)', color: 'var(--color-text-body)' }}>FORTNOX</div>
               <div className="h-12 rounded flex items-center justify-center font-bold" style={{ backgroundColor: 'var(--color-surface-hover)', color: 'var(--color-text-body)' }}>STRIPE</div>
               <div className="h-12 rounded flex items-center justify-center font-bold" style={{ backgroundColor: 'var(--color-surface-hover)', color: 'var(--color-text-body)' }}>VISITA</div>
               <div className="h-12 rounded flex items-center justify-center font-bold" style={{ backgroundColor: 'var(--color-surface-hover)', color: 'var(--color-text-body)' }}>KAMMARKOLLEGIET</div>
            </div>
         </div>
      </div>
    </div>
  );
};