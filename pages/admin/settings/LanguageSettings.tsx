import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Globe,
  Plus,
  Pencil,
  Trash2,
  Languages,
  Star,
  Loader2,
  X,
  Wand2,
} from 'lucide-react';
import {
  fetchLanguages,
  createLanguage,
  updateLanguage,
  deleteLanguage,
  refreshLanguages,
  autoTranslate,
  fetchTranslations,
} from '../../../src/shared/services/language.service';
import { AppLanguage, getLanguages } from '../../../src/shared/utils/language.utils';
import { applyLanguageResources, reconcileActiveLanguage } from '../../../src/i18n/dynamicLanguages';
import { TranslationEditor } from './components/TranslationEditor';
import { useToast } from '../../../src/shared/context/ToastContext';

// Convenience suggestions for the "code" field - any BCP-47 code is accepted
const COMMON_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'sv', name: 'Swedish', native: 'Svenska' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'it', name: 'Italian', native: 'Italiano' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands' },
  { code: 'no', name: 'Norwegian', native: 'Norsk' },
  { code: 'da', name: 'Danish', native: 'Dansk' },
  { code: 'fi', name: 'Finnish', native: 'Suomi' },
  { code: 'pl', name: 'Polish', native: 'Polski' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'zh', name: 'Chinese', native: '中文' },
];

interface LanguageForm {
  code: string;
  name: string;
  nativeName: string;
  isEnabled: boolean;
  isDefault: boolean;
  sortOrder: number;
  autoTranslate: boolean;
}

const emptyForm: LanguageForm = {
  code: '',
  name: '',
  nativeName: '',
  isEnabled: true,
  isDefault: false,
  sortOrder: 0,
  autoTranslate: true,
};

export const LanguageSettings: React.FC = () => {
  const { t } = useTranslation('admin');
  const toast = useToast();

  const [languages, setLanguageList] = useState<AppLanguage[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AppLanguage | null>(null);
  const [form, setForm] = useState<LanguageForm>(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [editorLang, setEditorLang] = useState<AppLanguage | null>(null);
  const [translatingCode, setTranslatingCode] = useState<string | null>(null);

  const load = async () => {
    try {
      setLanguageList(await fetchLanguages(true));
    } catch (error) {
      console.error('Failed to load languages:', error);
      toast.error(t('languageSettings.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After every mutation: refresh the shared list, reload the table and
  // reconcile the active UI language (in case it was disabled/deleted)
  const afterMutation = async () => {
    await refreshLanguages();
    await load();
    await reconcileActiveLanguage(getLanguages());
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (lang: AppLanguage) => {
    setEditing(lang);
    setForm({
      code: lang.code,
      name: lang.name,
      nativeName: lang.native_name,
      isEnabled: lang.is_enabled,
      isDefault: lang.is_default,
      sortOrder: lang.sort_order,
      autoTranslate: false,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleCodeChange = (code: string) => {
    const normalized = code.trim().toLowerCase();
    const known = COMMON_LANGUAGES.find((l) => l.code === normalized);
    setForm((prev) => ({
      ...prev,
      code: normalized,
      // Auto-fill names only while they are untouched or match a suggestion
      name: known && (!prev.name || COMMON_LANGUAGES.some((l) => l.name === prev.name)) ? known.name : prev.name,
      nativeName: known && (!prev.nativeName || COMMON_LANGUAGES.some((l) => l.native === prev.nativeName)) ? known.native : prev.nativeName,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!form.code || !form.name.trim() || !form.nativeName.trim()) {
      setFormError(t('languageSettings.modal.required'));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        native_name: form.nativeName.trim(),
        is_enabled: form.isDefault ? true : form.isEnabled,
        is_default: form.isDefault,
        sort_order: form.sortOrder,
      };
      if (editing) {
        await updateLanguage(editing.code, payload);
      } else {
        await createLanguage({ code: form.code, ...payload });
        if (form.autoTranslate) {
          // Fire off machine translation in the background - it can take a
          // few minutes for the full bundle; the page stays usable.
          runAutoTranslate(form.code, form.name.trim());
        }
      }
      setModalOpen(false);
      await afterMutation();
      toast.success(t('languageSettings.saved'));
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t('languageSettings.saveError'));
    } finally {
      setSaving(false);
    }
  };

  // Machine-translate every missing key of a language from English.
  // Runs in the background so the page stays responsive.
  const runAutoTranslate = async (code: string, displayName: string) => {
    setTranslatingCode(code);
    toast.info(t('languageSettings.autoTranslating', { name: displayName }), 6000);
    try {
      const result = await autoTranslate(code);
      // Push the fresh bundles into the live i18n instance
      const resources = await fetchTranslations(code);
      applyLanguageResources(code, resources);
      if (result.quota_reached) {
        toast.warning(
          t('languageSettings.autoTranslateQuota', { count: result.total_translated }),
          8000
        );
      } else {
        toast.success(
          t('languageSettings.autoTranslated', { count: result.total_translated })
        );
      }
    } catch (error) {
      console.error('Auto-translate failed:', error);
      toast.error(t('languageSettings.autoTranslateError'));
    } finally {
      setTranslatingCode(null);
    }
  };

  const handleAutoTranslate = (lang: AppLanguage) => {
    if (!window.confirm(t('languageSettings.autoTranslateConfirm', { name: lang.name }))) return;
    runAutoTranslate(lang.code, lang.name);
  };

  const handleToggleEnabled = async (lang: AppLanguage) => {
    try {
      await updateLanguage(lang.code, { is_enabled: !lang.is_enabled });
      await afterMutation();
      if (editorLang && editorLang.code === lang.code && lang.is_enabled) {
        setEditorLang(null);
      }
    } catch (error) {
      console.error('Failed to toggle language:', error);
      toast.error(t('languageSettings.saveError'));
    }
  };

  const handleSetDefault = async (lang: AppLanguage) => {
    try {
      await updateLanguage(lang.code, { is_default: true });
      await afterMutation();
      toast.success(t('languageSettings.saved'));
    } catch (error) {
      console.error('Failed to set default language:', error);
      toast.error(t('languageSettings.saveError'));
    }
  };

  const handleDelete = async (lang: AppLanguage) => {
    if (!window.confirm(t('languageSettings.confirmDelete', { name: lang.name }))) return;
    try {
      await deleteLanguage(lang.code);
      if (editorLang?.code === lang.code) setEditorLang(null);
      await afterMutation();
      toast.success(t('languageSettings.deleted'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('languageSettings.deleteError'));
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Globe className="w-6 h-6 text-[#ff1b00]" />
            {t('languageSettings.title')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{t('languageSettings.subtitle')}</p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2 bg-[#ff1b00] text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          {t('languageSettings.addLanguage')}
        </button>
      </div>

      {/* Languages table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-500">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            {t('languageSettings.loading')}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                <th className="px-5 py-3">{t('languageSettings.colLanguage')}</th>
                <th className="px-5 py-3">{t('languageSettings.colCode')}</th>
                <th className="px-5 py-3">{t('languageSettings.colStatus')}</th>
                <th className="px-5 py-3">{t('languageSettings.colDefault')}</th>
                <th className="px-5 py-3 text-right">{t('languageSettings.colActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {languages.map((lang) => (
                <tr key={lang.code} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="font-medium text-gray-900">{lang.native_name}</div>
                    <div className="text-xs text-gray-400">{lang.name}</div>
                  </td>
                  <td className="px-5 py-3">
                    <span className="font-mono text-xs uppercase bg-gray-100 px-2 py-1 rounded">
                      {lang.code}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <label
                      className={`inline-flex items-center gap-2.5 select-none ${
                        lang.is_default ? 'cursor-not-allowed' : 'cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="peer sr-only"
                        checked={lang.is_enabled}
                        disabled={lang.is_default}
                        onChange={() => handleToggleEnabled(lang)}
                        aria-label={`${lang.is_enabled ? 'Disable' : 'Enable'} ${lang.name}`}
                      />
                      {/* Switch track + knob; uses the native checkbox state so
                          it renders reliably on iOS Safari / Android Chrome. */}
                      <span
                        className="relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full bg-gray-300 transition-colors
                          peer-checked:bg-green-500 peer-disabled:opacity-40
                          after:content-[''] after:absolute after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow
                          after:transition-transform peer-checked:after:translate-x-5"
                      />
                      <span className={lang.is_enabled ? 'text-green-600' : 'text-gray-400'}>
                        {lang.is_enabled
                          ? t('languageSettings.enabled')
                          : t('languageSettings.disabled')}
                      </span>
                    </label>
                  </td>
                  <td className="px-5 py-3">
                    {lang.is_default ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                        <Star className="w-3 h-3 fill-current" />
                        {t('languageSettings.default')}
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSetDefault(lang)}
                        className="text-xs text-gray-400 hover:text-amber-600 transition-colors"
                      >
                        {t('languageSettings.setDefault')}
                      </button>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() =>
                          setEditorLang(editorLang?.code === lang.code ? null : lang)
                        }
                        className={`p-2 rounded-lg transition-colors ${
                          editorLang?.code === lang.code
                            ? 'bg-red-50 text-[#ff1b00]'
                            : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                        }`}
                        title={t('languageSettings.editTranslations')}
                      >
                        <Languages className="w-4 h-4" />
                      </button>
                      {lang.code !== 'en' && (
                        <button
                          onClick={() => handleAutoTranslate(lang)}
                          disabled={translatingCode !== null}
                          className="p-2 rounded-lg text-gray-400 hover:bg-purple-50 hover:text-purple-600 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                          title={
                            translatingCode === lang.code
                              ? t('languageSettings.autoTranslating', { name: lang.name })
                              : t('languageSettings.autoTranslate')
                          }
                        >
                          {translatingCode === lang.code ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Wand2 className="w-4 h-4" />
                          )}
                        </button>
                      )}
                      <button
                        onClick={() => openEdit(lang)}
                        className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                        title={t('languageSettings.edit')}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(lang)}
                        disabled={lang.is_default || lang.code === 'en'}
                        className="p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                        title={
                          lang.is_default || lang.code === 'en'
                            ? t('languageSettings.cannotDelete')
                            : t('languageSettings.delete')
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Translation editor for the selected language */}
      {editorLang && <TranslationEditor language={editorLang} />}

      {/* Add / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Globe className="w-6 h-6" />
                {editing
                  ? t('languageSettings.modal.editTitle')
                  : t('languageSettings.modal.addTitle')}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('languageSettings.modal.code')} *
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  disabled={!!editing}
                  list="language-code-suggestions"
                  placeholder="es"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 font-mono disabled:bg-gray-100"
                />
                <datalist id="language-code-suggestions">
                  {COMMON_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name}
                    </option>
                  ))}
                </datalist>
                <p className="text-xs text-gray-400 mt-1">{t('languageSettings.modal.codeHint')}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('languageSettings.modal.name')} *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Spanish"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('languageSettings.modal.nativeName')} *
                </label>
                <input
                  type="text"
                  value={form.nativeName}
                  onChange={(e) => setForm({ ...form, nativeName: e.target.value })}
                  placeholder="Español"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('languageSettings.modal.sortOrder')}
                </label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="flex gap-6 pt-1">
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isDefault ? true : form.isEnabled}
                    disabled={form.isDefault}
                    onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  {t('languageSettings.modal.enabled')}
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  {t('languageSettings.modal.setAsDefault')}
                </label>
              </div>

              {!editing && (
                <label className="flex items-start gap-2 text-sm text-gray-700 cursor-pointer bg-purple-50 border border-purple-200 rounded-lg p-3">
                  <input
                    type="checkbox"
                    checked={form.autoTranslate}
                    onChange={(e) => setForm({ ...form, autoTranslate: e.target.checked })}
                    className="rounded border-gray-300 mt-0.5"
                  />
                  <span>
                    <span className="font-medium flex items-center gap-1">
                      <Wand2 className="w-4 h-4 text-purple-500" />
                      {t('languageSettings.modal.autoTranslateOnCreate')}
                    </span>
                    <span className="block text-xs text-gray-500 mt-0.5">
                      {t('languageSettings.modal.autoTranslateOnCreateHint')}
                    </span>
                  </span>
                </label>
              )}

              {formError && <p className="text-red-500 text-sm">{formError}</p>}

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {t('languageSettings.modal.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-[#ff1b00] text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {t('languageSettings.modal.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
