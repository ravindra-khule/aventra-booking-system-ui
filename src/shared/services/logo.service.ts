/**
 * Company Logo Service - Site-Wide Logo Management
 *
 * Loads the logo configured in Admin > Settings > Company Info
 * (settings table: category 'Company', key 'logo_url') and keeps
 * the shared logo state in sync so it is displayed everywhere.
 */

import { SettingsService, SETTINGS_CATEGORIES, SETTINGS_KEYS } from './settings.service';
import { getCompanyLogo, setCompanyLogo } from '../utils/logo.utils';

let loadPromise: Promise<string> | null = null;

/**
 * Fetch the configured company logo once and activate it.
 * Safe to call multiple times - only fetches the first time.
 */
export const ensureCompanyLogoLoaded = (): Promise<string> => {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const value = await SettingsService.get(SETTINGS_CATEGORIES.COMPANY, SETTINGS_KEYS.COMPANY_LOGO);
        setCompanyLogo(value);
      } catch (error) {
        console.error('Failed to load company logo setting:', error);
      }
      return getCompanyLogo();
    })();
  }
  return loadPromise;
};

/**
 * Force a re-fetch of the logo setting (e.g. after saving new company settings).
 */
export const refreshCompanyLogo = (): Promise<string> => {
  loadPromise = null;
  return ensureCompanyLogoLoaded();
};
