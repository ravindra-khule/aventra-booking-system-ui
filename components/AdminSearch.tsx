import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CornerDownLeft, Globe, Search, SearchX, X } from 'lucide-react';
import { AdminMenuItem, useAdminMenu } from './adminMenu';
import { getLanguages, subscribeLanguages, AppLanguage } from '../src/shared/utils/language.utils';

interface SearchResult extends AdminMenuItem {
  category: string | null;
}

interface AdminSearchProps {
  autoFocus?: boolean;
  onNavigate?: () => void;
}

// Wraps the matched portion of the label with an accent-colored highlight
const highlightMatch = (text: string, query: string) => {
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>
        {text.slice(index, index + query.length)}
      </span>
      {text.slice(index + query.length)}
    </>
  );
};

const AdminSearch: React.FC<AdminSearchProps> = ({ autoFocus = false, onNavigate }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { dashboardItem, visibleCategories } = useAdminMenu();

  // All languages (enabled + disabled) - reactive to admin changes
  const [allLanguages, setAllLanguages] = useState<AppLanguage[]>(() => getLanguages());
  useEffect(() => subscribeLanguages(() => setAllLanguages(getLanguages())), []);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Flatten the menu (dashboard + all categories the user's role can access)
  const searchableItems = useMemo<SearchResult[]>(() => {
    const items: SearchResult[] = [{ ...dashboardItem, category: null }];
    visibleCategories.forEach((category) => {
      category.items.forEach((item) => {
        items.push({ ...item, category: category.label });
      });
    });
    // Language tab values: every language (enabled AND disabled) findable by
    // name, native name, code or status; every translation namespace too.
    const canSeeSettings = visibleCategories.some((c) =>
      c.items.some((i) => i.path === '/admin/settings/languages')
    );
    if (canSeeSettings) {
      allLanguages.forEach((lang) => {
        items.push({
          label: `${lang.name} (${lang.native_name})`,
          path: '/admin/settings/languages',
          icon: <Globe className="w-4 h-4" />,
          keywords: [
            lang.code,
            lang.name,
            lang.native_name,
            'language',
            'languages',
            'translation',
            'translations',
            'språk',
            'översättning',
            lang.is_enabled ? 'enabled' : 'disabled',
            lang.is_default ? 'default' : '',
          ].filter(Boolean),
          category: t('admin:languages'),
        });
      });
    }
    return items;
  }, [dashboardItem, visibleCategories, allLanguages, t]);

  const trimmedQuery = query.trim();

  const results = useMemo(() => {
    if (!trimmedQuery) return [];
    const q = trimmedQuery.toLowerCase();
    return searchableItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.keywords?.some((keyword) => keyword.toLowerCase().includes(q))
    );
  }, [trimmedQuery, searchableItems]);

  // Highlight the first result whenever the result set changes
  useEffect(() => {
    setActiveIndex(results.length > 0 ? 0 : -1);
  }, [results]);

  // Close the dropdown when clicking outside the component
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keep the highlighted option in view while navigating with arrow keys
  useEffect(() => {
    if (activeIndex < 0) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const selectResult = (result: SearchResult) => {
    navigate(result.path);
    setQuery('');
    setIsOpen(false);
    onNavigate?.();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = activeIndex >= 0 ? results[activeIndex] : results[0];
      if (target) selectResult(target);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      event.currentTarget.blur();
    }
  };

  const showDropdown = isOpen && trimmedQuery.length > 0;

  return (
    <div ref={containerRef} className="relative w-full">
      <Search
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
        style={{ color: 'var(--color-text-muted)' }}
      />
      <input
        type="text"
        value={query}
        autoFocus={autoFocus}
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={t('admin:searchMenu')}
        aria-label={t('admin:searchMenu')}
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls="admin-search-results"
        aria-activedescendant={
          activeIndex >= 0 ? `admin-search-option-${activeIndex}` : undefined
        }
        className="w-full pl-9 pr-8 py-2 text-sm border rounded-lg bg-gray-50 focus:bg-white focus:outline-none transition-colors"
        style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          aria-label={t('admin:clearSearch')}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-200 transition-colors"
        >
          <X className="w-3.5 h-3.5" style={{ color: 'var(--color-text-muted)' }} />
        </button>
      )}

      {showDropdown && (
        <div
          className="absolute left-0 right-0 mt-2 bg-white border rounded-lg shadow-lg overflow-hidden z-50"
          style={{ borderColor: 'var(--color-border)' }}
        >
          {results.length > 0 ? (
            <ul
              ref={listRef}
              id="admin-search-results"
              role="listbox"
              className="max-h-80 overflow-y-auto py-1"
            >
              {results.map((result, index) => (
                <li
                  key={`${result.path}::${result.label}`}
                  id={`admin-search-option-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={index === activeIndex}
                >
                  <button
                    type="button"
                    onClick={() => selectResult(result)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors"
                    style={
                      index === activeIndex ? { backgroundColor: 'rgb(var(--brand-primary-rgb, 255 27 0) / 0.1)' } : undefined
                    }
                  >
                    <span
                      className="flex-shrink-0"
                      style={{ color: index === activeIndex ? 'var(--color-primary)' : 'var(--color-text-muted)' }}
                    >
                      {result.icon}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span
                        className="block text-sm font-medium truncate"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        {highlightMatch(result.label, trimmedQuery)}
                      </span>
                      {result.category && (
                        <span className="block text-xs truncate" style={{ color: 'var(--color-text-muted)' }}>
                          {result.category}
                        </span>
                      )}
                    </span>
                    {index === activeIndex && (
                      <CornerDownLeft
                        className="w-3.5 h-3.5 flex-shrink-0"
                        style={{ color: 'var(--color-text-muted)' }}
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
              <SearchX className="w-6 h-6" style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                {t('admin:noSearchResults')}{' '}
                <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
                  &ldquo;{trimmedQuery}&rdquo;
                </span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminSearch;
