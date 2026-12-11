import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Save, Search, Table as TableIcon, Braces, Loader2, Wand2 } from 'lucide-react';
import i18n from '../../../../src/i18n/config';
import { I18N_NAMESPACES, applyLanguageResources } from '../../../../src/i18n/dynamicLanguages';
import { AppLanguage } from '../../../../src/shared/utils/language.utils';
import {
  autoTranslate,
  fetchNamespace,
  fetchTranslations,
  saveTranslations,
  TranslationBundle,
  LanguageResources,
} from '../../../../src/shared/services/language.service';
import { useToast } from '../../../../src/shared/context/ToastContext';

interface TranslationEditorProps {
  language: AppLanguage;
}

type FlatMap = Record<string, string>;

// i18next resources are nested objects; flatten to dot-notation for the table
const flatten = (obj: unknown, prefix = '', out: FlatMap = {}): FlatMap => {
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      flatten(v, prefix ? `${prefix}.${k}` : k, out);
    }
  } else if (prefix) {
    out[prefix] = typeof obj === 'string' ? obj : JSON.stringify(obj);
  }
  return out;
};

const unflatten = (flat: FlatMap): TranslationBundle => {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(flat)) {
    const parts = key.split('.');
    let node = out;
    for (let i = 0; i < parts.length - 1; i++) {
      node = (node[parts[i]] ??= {}) as Record<string, unknown>;
    }
    node[parts[parts.length - 1]] = val;
  }
  return out as TranslationBundle;
};

const MAX_RENDERED_ROWS = 400;

/** Normalize a label to PascalCase (e.g. "tour-details"/"TOUR DETAILS" -> "TourDetails"). */
const toPascalCase = (s: string): string =>
  s
    .replace(/[-_ ]+([a-zA-Z0-9])/g, (_, c) => c.toUpperCase())
    .replace(/^[a-z]/, (c) => c.toUpperCase());

export const TranslationEditor: React.FC<TranslationEditorProps> = ({ language }) => {
  const { t } = useTranslation('admin');
  const toast = useToast();

  const [ns, setNs] = useState<string>(I18N_NAMESPACES[0]);
  const [mode, setMode] = useState<'table' | 'json'>('table');
  const [stored, setStored] = useState<TranslationBundle>({});
  const [edits, setEdits] = useState<FlatMap>({});
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [search, setSearch] = useState('');
  const [untranslatedOnly, setUntranslatedOnly] = useState(false);
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);

  // English reference comes from the live i18next bundle (bundled + DB)
  const reference = useMemo<FlatMap>(
    () => flatten(i18n.getResourceBundle('en', ns) || {}),
    [ns]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setEdits({});
    fetchNamespace(language.code, ns)
      .then((data) => {
        if (cancelled) return;
        const bundle = data || {};
        setStored(bundle);
        // JSON editor pre-fills with stored translations, or the English
        // reference as a starting point when the namespace is empty
        const base = Object.keys(bundle).length > 0 ? bundle : unflatten(reference);
        setJsonText(JSON.stringify(base, null, 2));
      })
      .catch((error) => {
        console.error('Failed to load namespace translations:', error);
        if (!cancelled) {
          setStored({});
          setJsonText(JSON.stringify(unflatten(reference), null, 2));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language.code, ns]);

  const flatStored = useMemo(() => flatten(stored), [stored]);

  // --- Cross-namespace search ------------------------------------------------
  // When the box has text, search every namespace - not just the active tab.
  const [allBundles, setAllBundles] = useState<LanguageResources | null>(null);
  useEffect(() => {
    setAllBundles(null); // reset when the language changes
  }, [language.code]);
  useEffect(() => {
    if (!search.trim() || allBundles) return;
    fetchTranslations(language.code)
      .then(setAllBundles)
      .catch((e) => console.error('Failed to load all translations:', e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, allBundles, language.code]);

  const referenceFor = useMemo(
    () => (n: string) => flatten(i18n.getResourceBundle('en', n) || {}),
    []
  );

  const globalResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || !allBundles) return null;
    return I18N_NAMESPACES.map((n) => {
      const flat = flatten((allBundles[n] || {}) as FlatMap) as FlatMap;
      const ref = referenceFor(n);
      const keys = Array.from(new Set([...Object.keys(ref), ...Object.keys(flat)]))
        .sort()
        .filter(
          (k) =>
            k.toLowerCase().includes(q) ||
            ref[k]?.toLowerCase().includes(q) ||
            (flat[k] ?? '').toLowerCase().includes(q)
        )
        .slice(0, MAX_RENDERED_ROWS);
      return { ns: n, keys, flat, ref };
    }).filter((g) => g.keys.length > 0);
  }, [search, allBundles, referenceFor]);

  const allKeys = useMemo(
    () => Array.from(new Set([...Object.keys(reference), ...Object.keys(flatStored)])).sort(),
    [reference, flatStored]
  );

  const filteredKeys = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allKeys.filter((key) => {
      if (untranslatedOnly && flatStored[key] !== undefined) return false;
      if (!q) return true;
      const value = edits[key] ?? flatStored[key] ?? '';
      return (
        key.toLowerCase().includes(q) ||
        reference[key]?.toLowerCase().includes(q) ||
        value.toLowerCase().includes(q)
      );
    });
  }, [allKeys, flatStored, edits, reference, search, untranslatedOnly]);

  const renderKeys = filteredKeys.slice(0, MAX_RENDERED_ROWS);
  const editCount = Object.keys(edits).length;

  /** Jump from a global-search match to that namespace + row (with highlight). */
  const jumpToKey = (nsName: string, key: string) => {
    setNs(nsName);
    setSearch('');
    setFocusKey(key);
  };

  useEffect(() => {
    if (!focusKey) return;
    const t = setTimeout(() => {
      const el = document.getElementById(`trans-row-${focusKey}`);
      if (el) {
        el.scrollIntoView({ block: 'center' });
        setTimeout(() => setFocusKey(null), 2500); // highlight fade window
      }
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, filteredKeys, loading]);

  const saveTable = async () => {
    setSaving(true);
    try {
      const merged: FlatMap = { ...flatStored, ...edits };
      // Empty values are dropped so i18next falls back to English
      for (const key of Object.keys(merged)) {
        if (merged[key] === '') delete merged[key];
      }
      const bundle = unflatten(merged);
      await saveTranslations(language.code, ns, bundle);
      applyLanguageResources(language.code, { [ns]: bundle });
      setStored(bundle);
      setEdits({});
      toast.success(t('languageSettings.editor.saved'));
    } catch (error) {
      console.error('Failed to save translations:', error);
      toast.error(t('languageSettings.editor.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleAutoTranslate = async () => {
    if (language.code === 'en') return;
    setTranslating(true);
    try {
      const result = await autoTranslate(language.code, ns);
      const refreshed = await fetchNamespace(language.code, ns);
      setStored(refreshed);
      setEdits({});
      setJsonText(JSON.stringify(refreshed, null, 2));
      applyLanguageResources(language.code, { [ns]: refreshed });
      toast.success(
        t('languageSettings.editor.autoTranslated', { count: result.total_translated })
      );
    } catch (error) {
      console.error('Auto-translate failed:', error);
      toast.error(t('languageSettings.editor.autoTranslateError'));
    } finally {
      setTranslating(false);
    }
  };

  const saveJson = async () => {
    setJsonError('');
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setJsonError(t('languageSettings.editor.invalidJson'));
      return;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setJsonError(t('languageSettings.editor.invalidJson'));
      return;
    }
    setSaving(true);
    try {
      const bundle = parsed as TranslationBundle;
      await saveTranslations(language.code, ns, bundle);
      applyLanguageResources(language.code, { [ns]: bundle });
      setStored(bundle);
      setEdits({});
      toast.success(t('languageSettings.editor.saved'));
    } catch (error) {
      console.error('Failed to save translations:', error);
      toast.error(t('languageSettings.editor.saveError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('languageSettings.editor.title', {
            language: language.native_name,
          })}
          <span className="ml-2 text-xs font-mono text-gray-400 uppercase">{language.code}</span>
        </h3>
        <div className="flex items-center gap-2">
          {/* Mode toggle */}
          <div className="flex rounded-lg border border-gray-300 overflow-hidden">
            <button
              onClick={() => setMode('table')}
              className={`px-3 py-1.5 text-sm flex items-center gap-1 ${
                mode === 'table' ? 'bg-[#ff1b00] text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <TableIcon className="w-4 h-4" />
              {t('languageSettings.editor.tableMode')}
            </button>
            <button
              onClick={() => setMode('json')}
              className={`px-3 py-1.5 text-sm flex items-center gap-1 ${
                mode === 'json' ? 'bg-[#ff1b00] text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Braces className="w-4 h-4" />
              {t('languageSettings.editor.jsonMode')}
            </button>
          </div>
          {language.code !== 'en' && (
            <button
              onClick={handleAutoTranslate}
              disabled={translating || loading || saving}
              className="px-3 py-1.5 border border-gray-300 text-sm rounded-lg hover:bg-gray-50 disabled:opacity-50 flex items-center gap-2 text-gray-700"
              title={t('languageSettings.editor.autoTranslateHint')}
            >
              {translating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Wand2 className="w-4 h-4" />
              )}
              {t('languageSettings.editor.autoTranslate')}
            </button>
          )}
          <button
            onClick={mode === 'table' ? saveTable : saveJson}
            disabled={saving || loading || (mode === 'table' && editCount === 0)}
            className="px-4 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {t('languageSettings.editor.save')}
            {mode === 'table' && editCount > 0 && ` (${editCount})`}
          </button>
        </div>
      </div>

      {/* Namespace tabs - labels normalized to PascalCase for consistency */}
      <div className="flex flex-wrap gap-1 mb-4 border-b border-gray-200 pb-3">
        {I18N_NAMESPACES.map((namespace) => (
          <button
            key={namespace}
            onClick={() => setNs(namespace)}
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition ${
              ns === namespace
                ? 'bg-red-50 text-[#ff1b00] border border-[#ff1b00]'
                : 'text-gray-600 hover:bg-gray-100 border border-transparent'
            }`}
          >
            {toPascalCase(namespace)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
          {t('languageSettings.editor.loading')}
        </div>
      ) : mode === 'table' ? (
        <>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('languageSettings.editor.searchPlaceholder')}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={untranslatedOnly}
                onChange={(e) => setUntranslatedOnly(e.target.checked)}
                className="rounded border-gray-300"
              />
              {t('languageSettings.editor.untranslatedOnly')}
            </label>
            <span className="text-xs text-gray-400 ml-auto">
              {t('languageSettings.editor.showing', {
                shown: renderKeys.length,
                total: filteredKeys.length,
              })}
            </span>
          </div>

          {/* Global search: matches grouped by namespace, across ALL tabs */}
          {globalResults ? (
            <div className="border border-gray-200 rounded-lg overflow-hidden max-h-[480px] overflow-y-auto">
              {globalResults.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-gray-400">
                  {allBundles
                    ? t('languageSettings.editor.noKeysAnywhere')
                    : t('languageSettings.editor.searchingAll')}
                </div>
              )}
              {globalResults.map((group) => (
                <div key={group.ns}>
                  <button
                    type="button"
                    onClick={() => setNs(group.ns)}
                    className="w-full sticky top-0 bg-gray-100 px-3 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-2 hover:bg-gray-200 transition-colors"
                  >
                    <span className="text-[#ff1b00]">{toPascalCase(group.ns)}</span>
                    <span className="text-gray-400 normal-case">
                      ({group.keys.length} {t('languageSettings.editor.matches')})
                    </span>
                  </button>
                  {group.keys.map((key) => (
                    <div
                      key={`${group.ns}.${key}`}
                      onClick={() => jumpToKey(group.ns, key)}
                      title="Click to jump to this key"
                      className="grid grid-cols-[minmax(140px,220px)_1fr_1fr] gap-px border-t border-gray-100 cursor-pointer hover:bg-red-50/40 transition-colors"
                    >
                      <div className="px-3 py-2 text-xs font-mono text-gray-500 break-all self-center">
                        {key}
                      </div>
                      <div className="px-3 py-2 text-sm text-gray-600 break-words self-center">
                        {group.ref[key] ?? ''}
                      </div>
                      <div className="px-3 py-2 text-sm break-words self-center">
                        {group.flat[key] ?? (
                          <span className="text-amber-600">
                            {group.ref[key] ?? ''}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="grid grid-cols-[minmax(140px,220px)_1fr_1fr] gap-px bg-gray-100 text-xs font-semibold text-gray-500 uppercase">
              <div className="bg-gray-50 px-3 py-2">{t('languageSettings.editor.colKey')}</div>
              <div className="bg-gray-50 px-3 py-2">{t('languageSettings.editor.colEnglish')}</div>
              <div className="bg-gray-50 px-3 py-2">
                {t('languageSettings.editor.colTranslation')}
              </div>
            </div>
            <div className="max-h-[480px] overflow-y-auto divide-y divide-gray-100">
              {renderKeys.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-gray-400">
                  {t('languageSettings.editor.noKeys')}
                </div>
              )}
              {renderKeys.map((key) => {
                const hasStored = flatStored[key] !== undefined;
                const value = edits[key] ?? flatStored[key] ?? '';
                return (
                  <div
                    key={key}
                    id={`trans-row-${key}`}
                    className={`grid grid-cols-[minmax(140px,220px)_1fr_1fr] gap-px ${
                      !hasStored ? 'bg-amber-50/50' : ''
                    } ${key === focusKey ? 'ring-2 ring-[#ff1b00] ring-inset bg-red-50' : ''}`}
                  >
                    <div className="px-3 py-2 text-xs font-mono text-gray-500 break-all self-center">
                      {key}
                    </div>
                    <div className="px-3 py-2 text-sm text-gray-600 break-words self-center">
                      {reference[key] ?? ''}
                    </div>
                    <div className="px-2 py-1.5">
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => {
                          const v = e.target.value;
                          setEdits((prev) => {
                            if (v === (flatStored[key] ?? '')) {
                              const { [key]: _drop, ...rest } = prev;
                              return rest;
                            }
                            return { ...prev, [key]: v };
                          });
                        }}
                        placeholder={reference[key] ?? ''}
                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-red-500 focus:border-red-500 bg-white"
                      />
                    </div>
                  </div>
                );
              })}
              {filteredKeys.length > MAX_RENDERED_ROWS && (
                <div className="px-4 py-3 text-center text-xs text-gray-400">
                  {t('languageSettings.editor.tooMany', { max: MAX_RENDERED_ROWS })}
                </div>
              )}
            </div>
          </div>
          )}
        </>
      ) : (
        <>
          <p className="text-xs text-gray-500 mb-2">{t('languageSettings.editor.jsonHint')}</p>
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            spellCheck={false}
            className="w-full h-[480px] px-3 py-2 font-mono text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          {jsonError && <p className="text-red-500 text-xs mt-2">{jsonError}</p>}
        </>
      )}
    </div>
  );
};
