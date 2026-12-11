/**
 * useCompanyLogo - React hook for the site-wide company logo
 *
 * Returns the logo URL configured in Admin > Settings > Company Info
 * and re-renders the component when it changes.
 */

import { useEffect, useState } from 'react';
import { getCompanyLogo, subscribeCompanyLogo } from '../utils/logo.utils';
import { ensureCompanyLogoLoaded } from '../services/logo.service';

export const useCompanyLogo = (): string => {
  const [logo, setLogo] = useState<string>(getCompanyLogo());

  useEffect(() => {
    ensureCompanyLogoLoaded();
    const unsubscribe = subscribeCompanyLogo(setLogo);
    return unsubscribe;
  }, []);

  return logo;
};
