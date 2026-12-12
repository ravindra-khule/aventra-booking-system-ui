/**
 * Branding Service - Custom brand colour persistence
 *
 * The brand theme is stored as a JSON payload under the `Branding` /
 * `theme` setting so it can be read/written with the generic
 * settings-get / settings-update API endpoints.
 */

import {
  BrandTheme,
  DEFAULT_BRAND_THEME,
  sanitizeBrandTheme,
} from '../config/brandTheme';
import { SettingsService, SETTINGS_CATEGORIES } from './settings.service';

export const BRANDING_CATEGORY = SETTINGS_CATEGORIES.BRANDING;
export const BRANDING_THEME_KEY = 'theme';

/** Load the stored brand theme. Falls back to defaults on any failure. */
export const getBrandTheme = async (): Promise<BrandTheme> => {
  try {
    const raw = await SettingsService.get(BRANDING_CATEGORY, BRANDING_THEME_KEY);
    if (!raw) return { ...DEFAULT_BRAND_THEME, colors: { ...DEFAULT_BRAND_THEME.colors } };
    return sanitizeBrandTheme(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_BRAND_THEME, colors: { ...DEFAULT_BRAND_THEME.colors } };
  }
};

/** Persist the brand theme. */
export const saveBrandTheme = async (theme: BrandTheme): Promise<boolean> => {
  const sanitized = sanitizeBrandTheme(theme);
  return SettingsService.update(
    BRANDING_CATEGORY,
    BRANDING_THEME_KEY,
    JSON.stringify(sanitized)
  );
};
