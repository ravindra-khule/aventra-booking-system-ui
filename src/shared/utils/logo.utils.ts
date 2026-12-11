/**
 * Company Logo Utilities
 *
 * Holds the site-wide company logo URL configured in
 * Admin > Settings > Company Info (settings table: logo_url)
 * and notifies subscribers when it changes.
 */

export const DEFAULT_LOGO_URL = '/logo.png';

let activeLogo = DEFAULT_LOGO_URL;
const logoListeners = new Set<(logoUrl: string) => void>();

/**
 * Get the site-wide company logo URL.
 * Falls back to DEFAULT_LOGO_URL until settings are loaded or when no logo is set.
 */
export const getCompanyLogo = (): string => activeLogo;

/**
 * Set the site-wide company logo and notify subscribers (e.g. useCompanyLogo hooks).
 */
export const setCompanyLogo = (url: string | null | undefined): void => {
  const normalized = (url || '').trim() || DEFAULT_LOGO_URL;
  if (normalized === activeLogo) return;
  activeLogo = normalized;
  logoListeners.forEach((listener) => listener(activeLogo));
};

/**
 * Subscribe to company logo changes. Returns an unsubscribe function.
 */
export const subscribeCompanyLogo = (listener: (logoUrl: string) => void): (() => void) => {
  logoListeners.add(listener);
  return () => {
    logoListeners.delete(listener);
  };
};
