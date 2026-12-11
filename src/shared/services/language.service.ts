/**
 * Language Service - Dynamic Multi-Language Management
 *
 * Talks to the backend language endpoints:
 *   GET    /api/languages-list.php?all=1
 *   POST   /api/languages-create.php
 *   PUT    /api/languages-update.php
 *   DELETE /api/languages-delete.php
 *   GET    /api/translations-get.php?lang=xx[&ns=yy]
 *   PUT    /api/translations-update.php
 *
 * Keeps the shared enabled-language state (language.utils) in sync so the
 * language selector and i18n layer stay up to date without a reload.
 */

import {
  AppLanguage,
  getLanguages,
  setLanguages,
} from '../utils/language.utils';

const API_URL = () =>
  ((import.meta.env.VITE_REACT_APP_API_URL || 'http://127.0.0.1:5500') as string);

export type TranslationBundle = Record<string, unknown>;
export type LanguageResources = Record<string, TranslationBundle>;

const request = async <T>(
  path: string,
  options?: RequestInit
): Promise<T> => {
  const response = await fetch(`${API_URL()}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || `Request failed: ${path}`);
  }
  return data.data as T;
};

/** Fetch languages. Pass all=true for the admin view (includes disabled). */
export const fetchLanguages = async (all = false): Promise<AppLanguage[]> => {
  return request<AppLanguage[]>(`/api/languages-list.php${all ? '?all=1' : ''}`);
};

let loadPromise: Promise<AppLanguage[]> | null = null;

/**
 * Fetch the language list once and publish it to the shared store.
 * Safe to call multiple times - only fetches the first time.
 */
export const ensureLanguagesLoaded = (): Promise<AppLanguage[]> => {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        // Fetch ALL languages - including disabled ones. If we only fetched
        // enabled rows, a disabled bundled language would be absent and the
        // bundled fallback would re-add it as enabled (hiding the admin's
        // disable choice).
        const list = await fetchLanguages(true);
        setLanguages(list);
      } catch (error) {
        console.error('Failed to load languages:', error);
      }
      return getLanguages();
    })();
  }
  return loadPromise;
};

/** Force a re-fetch of the language list (e.g. after admin changes). */
export const refreshLanguages = (): Promise<AppLanguage[]> => {
  loadPromise = null;
  return ensureLanguagesLoaded();
};

/** Fetch all stored namespace bundles for a language. */
export const fetchTranslations = async (lang: string): Promise<LanguageResources> => {
  return request<LanguageResources>(`/api/translations-get.php?lang=${encodeURIComponent(lang)}`);
};

/** Fetch a single namespace bundle for a language. */
export const fetchNamespace = async (lang: string, namespace: string): Promise<TranslationBundle> => {
  return request<TranslationBundle>(
    `/api/translations-get.php?lang=${encodeURIComponent(lang)}&ns=${encodeURIComponent(namespace)}`
  );
};

export interface LanguageInput {
  name?: string;
  native_name?: string;
  is_enabled?: boolean;
  is_default?: boolean;
  sort_order?: number;
}

export const createLanguage = async (
  input: LanguageInput & { code: string; name: string; native_name: string }
): Promise<AppLanguage> => {
  const created = await request<AppLanguage>('/api/languages-create.php', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  await refreshLanguages();
  return created;
};

export const updateLanguage = async (code: string, input: LanguageInput): Promise<AppLanguage> => {
  const updated = await request<AppLanguage>('/api/languages-update.php', {
    method: 'PUT',
    body: JSON.stringify({ code, ...input }),
  });
  await refreshLanguages();
  return updated;
};

export const deleteLanguage = async (code: string): Promise<void> => {
  await request<unknown>('/api/languages-delete.php', {
    method: 'DELETE',
    body: JSON.stringify({ code }),
  });
  await refreshLanguages();
};

/** Save (upsert) a namespace bundle for a language. */
export const saveTranslations = async (
  lang: string,
  namespace: string,
  translations: TranslationBundle
): Promise<void> => {
  await request<unknown>('/api/translations-update.php', {
    method: 'PUT',
    body: JSON.stringify({ lang, namespace, translations }),
  });
};

export interface AutoTranslateResult {
  lang: string;
  source: string;
  mode: string;
  provider: string;
  total_translated: number;
  quota_reached: boolean;
  namespaces: Record<
    string,
    { keys: number; translated: number; failed: number; skipped: number }
  >;
}

/**
 * Machine-translate a language's missing keys from the source language
 * (default English). Omit namespace to translate the whole language -
 * that can take a few minutes for the full bundle.
 */
export const autoTranslate = async (
  lang: string,
  namespace?: string,
  mode: 'missing' | 'all' = 'missing'
): Promise<AutoTranslateResult> => {
  return request<AutoTranslateResult>('/api/languages-translate.php', {
    method: 'POST',
    body: JSON.stringify({ lang, ...(namespace ? { namespace } : {}), mode }),
  });
};
