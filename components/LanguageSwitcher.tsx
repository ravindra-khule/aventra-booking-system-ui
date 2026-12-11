import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { useEnabledLanguages } from '../src/shared/hooks';
import { ensureLanguageResources } from '../src/i18n/dynamicLanguages';

interface LanguageSwitcherProps {
  /** 'dropdown' for header use, 'inline' for mobile menus (renders the list directly). */
  variant?: 'dropdown' | 'inline';
  /** Optional class override for the trigger button. */
  buttonClassName?: string;
}

/** Map language codes to flagcdn country codes for flag images. */
const LANGUAGE_FLAGS: Record<string, string> = {
  en: 'gb', sv: 'se', es: 'es', de: 'de', fr: 'fr', it: 'it', pt: 'pt', nl: 'nl',
  no: 'no', nb: 'no', nn: 'no', da: 'dk', fi: 'fi', pl: 'pl', cs: 'cz', sk: 'sk',
  ru: 'ru', uk: 'ua', ja: 'jp', ko: 'kr', zh: 'cn', 'zh-hans': 'cn', 'zh-hant': 'tw',
  ar: 'sa', hi: 'in', bn: 'bd', ta: 'in', te: 'in', tr: 'tr', el: 'gr', ro: 'ro',
  hu: 'hu', bg: 'bg', hr: 'hr', sl: 'si', et: 'ee', lv: 'lv', lt: 'lt', he: 'il',
  fa: 'ir', ur: 'pk', th: 'th', vi: 'vn', id: 'id', ms: 'my', sw: 'ke',
};

const flagUrl = (langCode: string): string | null => {
  const base = langCode.toLowerCase().split('-')[0];
  const cc = LANGUAGE_FLAGS[langCode.toLowerCase()] || LANGUAGE_FLAGS[base];
  return cc ? `https://flagcdn.com/w20/${cc}.png` : null;
};

/** Flag image with graceful fallback when offline / unknown language. */
const Flag: React.FC<{ code: string }> = ({ code }) => {
  const url = flagUrl(code);
  const [failed, setFailed] = useState(false);
  if (!url || failed) {
    return (
      <span className="w-5 text-center text-[10px] font-bold uppercase text-gray-400">
        {code.split('-')[0]}
      </span>
    );
  }
  return (
    <img
      src={url}
      alt=""
      className="w-5 h-[15px] object-cover rounded-[2px] shadow-sm flex-shrink-0"
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
};

/**
 * Language selector listing every language enabled in
 * Admin > Settings > Languages. Loading the selected language's
 * stored translations happens on demand before switching.
 */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dropdown',
  buttonClassName = 'btn btn-secondary-dark btn-sm',
}) => {
  const { i18n } = useTranslation();
  const languages = useEnabledLanguages();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // i18n.language = the selected language. resolvedLanguage reports where
  // strings actually resolved from and falls back to 'en' for languages
  // with incomplete bundles - wrong source for "which language is chosen".
  const current = (i18n.language || 'en').toLowerCase();

  // Close the dropdown on outside clicks
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const select = async (code: string) => {
    setOpen(false);
    if (code === current) return;
    // Switch immediately - fallback (English) covers missing strings.
    // Stored translations are then merged in the background; react-i18next
    // re-renders automatically when the bundles arrive ('added' events).
    try {
      await i18n.changeLanguage(code);
    } catch (error) {
      console.error('Language switch failed:', error);
      return;
    }
    ensureLanguageResources(code);
  };

  if (variant === 'inline') {
    return (
      <div className="pl-3 pr-4 py-2 space-y-1">
        {languages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => select(lang.code)}
            className="w-full text-left border-transparent border-l-4 pl-3 pr-4 py-2 text-base font-medium flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
          >
            <Flag code={lang.code} />
            <span className="flex-1">
              {lang.name}
              {lang.native_name && lang.native_name !== lang.name && (
                <span className="ml-1 text-xs opacity-60">({lang.native_name})</span>
              )}
            </span>
            {lang.code === current && <Check className="h-4 w-4" />}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className={buttonClassName}
        title={languages.find((l) => l.code === current)?.name}
      >
        <Globe className="h-4 w-4" />
        <Flag code={current} />
        <span className="font-semibold">
          {languages.find((l) => l.code === current)?.name ||
            current.split('-')[0].toUpperCase()}
        </span>
        {languages.length > 1 && <ChevronDown className="h-3 w-3" />}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 py-1">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => select(lang.code)}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
            >
              <Flag code={lang.code} />
              <span className="flex-1">
                {lang.name}
                {lang.native_name && lang.native_name !== lang.name && (
                  <span className="ml-1 text-xs text-gray-400 dark:text-gray-500">
                    ({lang.native_name})
                  </span>
                )}
              </span>
              {lang.code === current && <Check className="h-4 w-4 text-[#ff1b00]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
