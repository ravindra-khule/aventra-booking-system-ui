import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Palette, RotateCcw, Save, Loader2, Eye, EyeOff } from 'lucide-react';
import {
  BrandColors,
  DEFAULT_BRAND_COLORS,
  isValidHex,
  normalizeHex,
} from '../../../src/shared/config/brandTheme';
import { useBrandTheme } from '../../../src/shared/context/BrandThemeContext';

type ColorKey = keyof BrandColors;

interface ColorFieldDef {
  key: ColorKey;
  labelKey: string;
  fallback: string;
}

const ACCENT_FIELDS: ColorFieldDef[] = [
  { key: 'primary', labelKey: 'branding.fields.primary', fallback: 'Primary color' },
  { key: 'secondary', labelKey: 'branding.fields.secondary', fallback: 'Secondary color' },
  { key: 'accent', labelKey: 'branding.fields.accent', fallback: 'Accent color' },
  { key: 'buttonText', labelKey: 'branding.fields.buttonText', fallback: 'Button text color' },
];

const SURFACE_FIELDS: ColorFieldDef[] = [
  { key: 'background', labelKey: 'branding.fields.background', fallback: 'Page background' },
  { key: 'backgroundAlt', labelKey: 'branding.fields.backgroundAlt', fallback: 'Section background' },
  { key: 'surface', labelKey: 'branding.fields.surface', fallback: 'Card / surface' },
  { key: 'textPrimary', labelKey: 'branding.fields.textPrimary', fallback: 'Primary text' },
  { key: 'textMuted', labelKey: 'branding.fields.textMuted', fallback: 'Muted text' },
  { key: 'border', labelKey: 'branding.fields.border', fallback: 'Border color' },
];

const PRESET: BrandColors = {
  ...DEFAULT_BRAND_COLORS,
  primary: '#1E40AF',
  secondary: '#F59E0B',
  accent: '#10B981',
};

/** Single color row: swatch picker + hex input */
const ColorField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
}> = ({ label, value, onChange }) => {
  const [hexText, setHexText] = useState(value);

  useEffect(() => setHexText(value), [value]);

  const handleHex = (raw: string) => {
    setHexText(raw);
    const normalized = normalizeHex(raw);
    if (normalized) onChange(normalized);
  };

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-white">
      <input
        type="color"
        value={isValidHex(value) ? value : '#000000'}
        onChange={(e) => onChange(e.target.value)}
        className="w-10 h-10 rounded cursor-pointer border border-gray-200 shrink-0"
        aria-label={label}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-700 truncate">{label}</p>
        <input
          type="text"
          value={hexText}
          onChange={(e) => handleHex(e.target.value)}
          className={`mt-0.5 w-full font-mono text-sm px-2 py-1 rounded border bg-white ${
            isValidHex(hexText) ? 'border-gray-200' : 'border-red-400'
          } focus:outline-none focus:ring-1 focus:ring-gray-400`}
          spellCheck={false}
        />
      </div>
    </div>
  );
};

/** Mock UI rendered with the draft palette so admins can preview before saving */
const PreviewPanel: React.FC<{ colors: BrandColors }> = ({ colors }) => {
  const { t } = useTranslation('settings');
  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ backgroundColor: colors.background, borderColor: colors.border }}
    >
      {/* Mock header */}
      <div
        className="px-5 py-3 flex items-center justify-between"
        style={{ backgroundColor: colors.surface, borderBottom: `1px solid ${colors.border}` }}
      >
        <span className="font-bold" style={{ color: colors.primary }}>Aventra</span>
        <div className="flex gap-4 text-sm" style={{ color: colors.textPrimary }}>
          <span style={{ color: colors.primary, fontWeight: 600 }}>
            {t('branding.preview.tours', 'Tours')}
          </span>
          <span>{t('branding.preview.about', 'About')}</span>
          <span>{t('branding.preview.contact', 'Contact')}</span>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Mock booking card */}
        <div
          className="rounded-lg p-4 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}
        >
          <h4 className="font-semibold mb-1" style={{ color: colors.textPrimary }}>
            {t('branding.preview.cardTitle', 'Northern Lights Adventure')}
          </h4>
          <p className="text-sm mb-3" style={{ color: colors.textMuted }}>
            {t('branding.preview.cardSub', 'Dec 24 – Dec 28 · 8 guests')}
          </p>
          <input
            type="text"
            placeholder={t('branding.preview.inputPlaceholder', 'Full name')}
            className="w-full text-sm px-3 py-2 rounded-md mb-3"
            style={{
              border: `1px solid ${colors.border}`,
              color: colors.textPrimary,
              backgroundColor: colors.background,
            }}
            readOnly
          />
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              className="px-5 py-1.5 text-sm font-bold uppercase tracking-wide rounded-full"
              style={{ backgroundColor: colors.primary, color: colors.buttonText }}
            >
              {t('branding.preview.bookNow', 'Book Now')}
            </button>
            <button
              type="button"
              className="px-5 py-1.5 text-sm font-bold uppercase tracking-wide rounded-full"
              style={{
                backgroundColor: 'transparent',
                color: colors.secondary === '#000000' || colors.secondary !== colors.background
                  ? colors.secondary : colors.textPrimary,
                border: `2px solid ${colors.secondary}`,
              }}
            >
              {t('branding.preview.details', 'Details')}
            </button>
            <span
              className="px-3 py-1.5 text-xs font-semibold rounded-full"
              style={{ backgroundColor: colors.accent, color: colors.buttonText }}
            >
              {t('branding.preview.badge', 'Best seller')}
            </span>
          </div>
        </div>

        {/* Mock alert */}
        <div
          className="rounded-lg p-3 text-sm"
          style={{
            backgroundColor: `${colors.primary}14`,
            border: `1px solid ${colors.primary}40`,
            color: colors.primary,
          }}
        >
          {t('branding.preview.alert', 'Only 3 seats left on this departure!')}
        </div>
      </div>
    </div>
  );
};

export const BrandSettings: React.FC = () => {
  const { t } = useTranslation('settings');
  const { theme, save, preview, loading } = useBrandTheme();

  const [enabled, setEnabled] = useState(theme.enabled);
  const [colors, setColors] = useState<BrandColors>(theme.colors);
  const [previewOn, setPreviewOn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  // Sync local draft state once the stored theme has loaded
  useEffect(() => {
    setEnabled(theme.enabled);
    setColors(theme.colors);
  }, [theme]);

  // Push draft palette to the global style tag while preview is on; revert on unmount
  useEffect(() => {
    if (previewOn) preview(colors);
    return undefined;
  }, [previewOn, colors, preview]);

  useEffect(() => () => preview(null), [preview]);

  const isDirty = useMemo(
    () => enabled !== theme.enabled || JSON.stringify(colors) !== JSON.stringify(theme.colors),
    [enabled, colors, theme]
  );

  const updateColor = (key: ColorKey, value: string) => {
    setColors((prev) => ({ ...prev, [key]: value }));
    // Customizing colours implies the user wants branding active
    setEnabled(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus('idle');
    const ok = await save({ enabled, colors });
    setSaving(false);
    setStatus(ok ? 'saved' : 'error');
    if (ok) setPreviewOn(false);
    setTimeout(() => setStatus('idle'), 3000);
  };

  const handleReset = async () => {
    setSaving(true);
    const ok = await save({ enabled: false, colors: { ...DEFAULT_BRAND_COLORS } });
    setSaving(false);
    if (ok) {
      setEnabled(false);
      setColors({ ...DEFAULT_BRAND_COLORS });
      setPreviewOn(false);
      setStatus('saved');
      setTimeout(() => setStatus('idle'), 3000);
    } else {
      setStatus('error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-6 max-w-5xl">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-red-50 text-primary">
            <Palette className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t('branding.title', 'Brand Theme')}
            </h1>
            <p className="text-gray-600 mt-1">
              {t(
                'branding.subtitle',
                'Customize the booking system colors to match your website branding. Works alongside Light and Dark mode.'
              )}
            </p>
          </div>
        </div>

        {/* Enable toggle + actions */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="flex items-center gap-3 cursor-pointer flex-1">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="w-5 h-5 accent-[var(--color-primary)]"
            />
            <span className="font-medium text-gray-800">
              {t('branding.enable', 'Enable custom brand colors')}
            </span>
          </label>
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setColors(PRESET)}
              className="px-3 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              {t('branding.samplePreset', 'Load sample palette')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="px-3 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center gap-2 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              {t('branding.reset', 'Reset to default')}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 items-start">
          {/* Color pickers */}
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h2 className="font-semibold text-gray-900 mb-1">
                {t('branding.accentSection', 'Brand accent colors')}
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                {t('branding.accentSectionHint', 'Applied in both Light and Dark mode.')}
              </p>
              <div className="space-y-2">
                {ACCENT_FIELDS.map((f) => (
                  <ColorField
                    key={f.key}
                    label={t(f.labelKey, f.fallback)}
                    value={colors[f.key]}
                    onChange={(v) => updateColor(f.key, v)}
                  />
                ))}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h2 className="font-semibold text-gray-900 mb-1">
                {t('branding.surfaceSection', 'Surfaces, text & borders')}
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                {t(
                  'branding.surfaceSectionHint',
                  'Applied in Light mode. Dark mode keeps its optimized contrast palette.'
                )}
              </p>
              <div className="space-y-2">
                {SURFACE_FIELDS.map((f) => (
                  <ColorField
                    key={f.key}
                    label={t(f.labelKey, f.fallback)}
                    value={colors[f.key]}
                    onChange={(v) => updateColor(f.key, v)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Live preview */}
          <div className="space-y-3 lg:sticky lg:top-20">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">
                {t('branding.preview.title', 'Live preview')}
              </h2>
              <button
                type="button"
                onClick={() => setPreviewOn((p) => !p)}
                className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                {previewOn ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {previewOn
                  ? t('branding.preview.stopSitePreview', 'Stop site-wide preview')
                  : t('branding.preview.sitePreview', 'Preview on site')}
              </button>
            </div>
            <p className="text-xs text-gray-500">
              {t(
                'branding.preview.hint',
                'The card below always reflects your draft colors. “Preview on site” temporarily applies them across the whole UI until you save or leave this page.'
              )}
            </p>
            <PreviewPanel colors={colors} />
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !isDirty}
            className="btn btn-primary btn-md flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {t('branding.save', 'Save changes')}
          </button>
          {status === 'saved' && (
            <span className="text-sm text-green-600 font-medium">
              {t('branding.saved', 'Brand colors saved.')}
            </span>
          )}
          {status === 'error' && (
            <span className="text-sm text-red-600 font-medium">
              {t('branding.saveError', 'Failed to save. Please try again.')}
            </span>
          )}
          {!enabled && status === 'idle' && (
            <span className="text-sm text-amber-600 font-medium">
              {t('branding.disabledHint', 'Branding is disabled — colors will not apply until enabled.')}
            </span>
          )}
          {enabled && isDirty && status === 'idle' && (
            <span className="text-sm text-gray-500">
              {t('branding.unsaved', 'Unsaved changes')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
