/**
 * useEnabledLanguages - React hook for the configured UI languages
 *
 * Returns the enabled languages from Admin > Settings > Languages
 * and re-renders the component when the list changes.
 */

import { useEffect, useState } from 'react';
import {
  AppLanguage,
  getEnabledLanguages,
  subscribeLanguages,
} from '../utils/language.utils';
import { ensureLanguagesLoaded } from '../services/language.service';

export const useEnabledLanguages = (): AppLanguage[] => {
  const [languages, setLanguages] = useState<AppLanguage[]>(getEnabledLanguages());

  useEffect(() => {
    ensureLanguagesLoaded();
    const unsubscribe = subscribeLanguages(() => setLanguages(getEnabledLanguages()));
    return unsubscribe;
  }, []);

  return languages;
};
