/**
 * Language Utilities
 *
 * Holds the list of UI languages configured in
 * Admin > Settings > Languages (backend `languages` table)
 * and notifies subscribers when it changes.
 */

export interface AppLanguage {
  id: number;
  code: string;
  name: string;
  native_name: string;
  is_enabled: boolean;
  is_default: boolean;
  sort_order: number;
}

// Built-in defaults matching the bundled locale files, so the
// selector already works before the backend list has loaded - and
// keeps working if the API is unreachable (the bundled translations
// for these languages always render).
export const DEFAULT_LANGUAGES: AppLanguage[] = [
  { id: 0, code: 'en', name: 'English', native_name: 'English', is_enabled: true, is_default: true, sort_order: 1 },
  { id: 0, code: 'sv', name: 'Swedish', native_name: 'Svenska', is_enabled: true, is_default: false, sort_order: 2 },
  { id: 0, code: 'es', name: 'Spanish', native_name: 'Español', is_enabled: true, is_default: false, sort_order: 3 },
  { id: 0, code: 'de', name: 'German', native_name: 'Deutsch', is_enabled: true, is_default: false, sort_order: 4 },
  { id: 0, code: 'zh', name: 'Chinese', native_name: '简体中文', is_enabled: true, is_default: false, sort_order: 5 },
];

let languages: AppLanguage[] = DEFAULT_LANGUAGES;
const listeners = new Set<(list: AppLanguage[]) => void>();

const notify = () => listeners.forEach((listener) => listener(languages));

export const getLanguages = (): AppLanguage[] => languages;

export const getEnabledLanguages = (): AppLanguage[] => languages.filter((l) => l.is_enabled);

export const getDefaultLanguage = (): AppLanguage =>
  languages.find((l) => l.is_default && l.is_enabled) ??
  languages.find((l) => l.is_enabled) ??
  DEFAULT_LANGUAGES[0];

export const setLanguages = (next: AppLanguage[]): void => {
  // Union with the bundled set: the API can add languages on top of the
  // statically shipped ones but never silently removes their translations.
  const apiCodes = new Set(next.map((l) => l.code.toLowerCase()));
  const merged = [...next, ...DEFAULT_LANGUAGES.filter((d) => !apiCodes.has(d.code))];
  languages = merged.length > 0 ? merged : DEFAULT_LANGUAGES;
  notify();
};

/** Subscribe to language list changes. Returns an unsubscribe function. */
export const subscribeLanguages = (listener: (list: AppLanguage[]) => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
