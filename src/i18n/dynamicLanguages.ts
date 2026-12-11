/**
 * Dynamic Language Loading
 *
 * Bundled English + Swedish translations are compiled into the app as the
 * always-available base/fallback. On startup this module additionally:
 *
 *   1. Fetches the languages enabled in Admin > Settings > Languages.
 *   2. Fetches each enabled language's stored translations and merges them
 *      into i18next on top of the bundled resources (DB values win).
 *   3. Extends i18next's supportedLngs with every enabled language.
 *   4. Resolves the active language: stored preference > browser > default.
 *
 * Languages added via the backend therefore work with zero code changes;
 * keys with no stored translation fall back to English automatically.
 */

import i18n from './config';
import {
  fetchLanguages,
  fetchTranslations,
  LanguageResources,
} from '../shared/services/language.service';
import { setLanguages, subscribeLanguages, getLanguages, AppLanguage } from '../shared/utils/language.utils';

// i18next namespaces - must match the JSON files under locales/<lang>/
export const I18N_NAMESPACES = [
  'common',
  'nav',
  'home',
  'tourDetails',
  'booking',
  'myPages',
  'waitlist',
  'admin',
  'footer',
  'demoLogin',
  'settings',
] as const;

const normalize = (code: string): string => code.toLowerCase();

/** Match a candidate code against enabled languages (exact, then prefix). */
const pickMatch = (candidate: string | null | undefined, enabledCodes: string[]): string | null => {
  if (!candidate) return null;
  const norm = normalize(candidate);
  const exact = enabledCodes.find((c) => c === norm);
  if (exact) return exact;
  const base = norm.split('-')[0];
  return enabledCodes.find((c) => c === base || c.split('-')[0] === base) ?? null;
};

/**
 * Merge a language's stored translations into i18next. Deep-merge +
 * overwrite means DB values override the bundled JSON; languages with no
 * stored translations get empty bundles so missing keys fall back cleanly.
 */
export const applyLanguageResources = (code: string, resources: LanguageResources): void => {
  I18N_NAMESPACES.forEach((ns) => {
    const bundle = (resources[ns] ?? {}) as Record<string, unknown>;
    i18n.addResourceBundle(code, ns, bundle, true, true);
  });
};

/** Extend i18next's language whitelist with every enabled language. */
export const syncSupportedLanguages = (languages: AppLanguage[]): string[] => {
  const codes = languages.filter((l) => l.is_enabled).map((l) => normalize(l.code));
  // 'cimode' is i18next's built-in debug language - always keep it
  const desired = Array.from(new Set(['en', ...codes, 'cimode']));

  // i18next's internal LanguageUtil caches the supportedLngs array by
  // reference at construction time, so the list must be mutated in place.
  // Replacing it leaves the whitelist stale and silently rejects new
  // languages at changeLanguage() (falls back to 'en').
  const optionList = i18n.options.supportedLngs;
  const langUtils = (
    i18n as unknown as {
      services?: { languageUtils?: { supportedLngs?: unknown } };
    }
  ).services?.languageUtils;
  const lists: string[][] = [
    ...(Array.isArray(optionList) ? [optionList as string[]] : []),
    ...(Array.isArray(langUtils?.supportedLngs) && langUtils.supportedLngs !== optionList
      ? [langUtils.supportedLngs as string[]]
      : []),
  ];

  if (lists.length === 0) {
    i18n.options.supportedLngs = desired;
  } else {
    lists.forEach((list) => {
      desired.forEach((code) => {
        if (!list.includes(code)) list.push(code);
      });
      for (let i = list.length - 1; i >= 0; i--) {
        if (!desired.includes(list[i])) list.splice(i, 1);
      }
    });
  }
  return codes;
};

// Keep i18next's whitelist in sync automatically whenever the shared
// language list changes (language added/enabled/disabled in the admin).
subscribeLanguages((list) => {
  syncSupportedLanguages(list);
});

/** Register a code in i18next's supportedLngs whitelist (mutated in place). */
const ensureSupported = (code: string): void => {
  const list = i18n.options.supportedLngs;
  if (Array.isArray(list) && !list.includes(code)) {
    (list as string[]).push(code);
  }
};

// Codes whose DB bundles were already fetched this session - bundled
// translations are the guaranteed base; a fetch failure never removes them.
const dbFetched = new Set<string>();

/**
 * Layer a language's stored DB translations over its bundled base (fetched
 * once per session). A bundled language keeps working if the fetch fails;
 * a language with no bundle still gets bundles so missing keys fall back
 * to English cleanly.
 */
export const ensureLanguageResources = async (code: string): Promise<void> => {
  const norm = normalize(code);
  ensureSupported(norm);
  if (dbFetched.has(norm)) return;
  dbFetched.add(norm);
  try {
    const resources = await fetchTranslations(norm);
    applyLanguageResources(norm, resources); // DB values win over bundles
  } catch (error) {
    console.error(`Failed to load translations for '${norm}':`, error);
    applyLanguageResources(norm, {}); // no-op over bundled; empty base otherwise
  }
};

/**
 * Reconcile the active language after the language list changes
 * (e.g. the current language was disabled or removed in the admin).
 */
export const reconcileActiveLanguage = async (languages: AppLanguage[]): Promise<void> => {
  const enabledCodes = syncSupportedLanguages(languages);
  const current = normalize(i18n.language || 'en');
  if (enabledCodes.includes(current)) return;

  const next =
    languages.find((l) => l.is_default && l.is_enabled)?.code ??
    enabledCodes[0] ??
    'en';
  await ensureLanguageResources(next);
  await i18n.changeLanguage(next);
};

/** Startup: pull all languages + enabled ones' translations into i18next. */
export const initDynamicLanguages = async (): Promise<void> => {
  try {
    // all=true: a disabled bundled language must stay absent from the
    // enabled list rather than being re-added by the bundled fallback.
    const languages = await fetchLanguages(true);
    if (!languages.length) return;
    setLanguages(languages);

    const enabled = languages.filter((l) => l.is_enabled);
    await Promise.all(
      enabled.map(async (lang) => {
        try {
          const resources = await fetchTranslations(lang.code);
          applyLanguageResources(lang.code, resources);
        } catch (error) {
          console.error(`Failed to load translations for '${lang.code}':`, error);
          applyLanguageResources(lang.code, {});
        }
      })
    );

    // Use the merged store (API ∪ bundled): splicing a bundled language out
    // of supportedLngs just because the API lacks a row for it would break
    // its guaranteed static translations.
    const merged = getLanguages();
    const enabledCodes = syncSupportedLanguages(merged);
    const defaultCode =
      merged.find((l) => l.is_default && l.is_enabled)?.code ?? 'en';

    const target =
      pickMatch(localStorage.getItem('preferredLanguage'), enabledCodes) ??
      pickMatch(typeof navigator !== 'undefined' ? navigator.language : null, enabledCodes) ??
      defaultCode;

    if (normalize(i18n.language) !== target) {
      await i18n.changeLanguage(target);
    }
  } catch (error) {
    // Backend unreachable -> bundled en/sv keep working as before
    console.error('Failed to initialize dynamic languages:', error);
  }
};
