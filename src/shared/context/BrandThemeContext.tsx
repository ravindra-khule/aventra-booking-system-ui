import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import {
  BrandColors,
  BrandTheme,
  DEFAULT_BRAND_THEME,
  buildBrandCss,
} from '../config/brandTheme';
import { getBrandTheme, saveBrandTheme } from '../services/branding.service';

const STYLE_ID = 'aventra-brand-theme';

interface BrandThemeContextType {
  /** Whether the stored theme has been fetched from the backend */
  loading: boolean;
  /** Whether custom branding is currently active */
  enabled: boolean;
  /** Active brand colors (defaults when disabled) */
  colors: BrandColors;
  /** Persisted theme */
  theme: BrandTheme;
  /** Save a new theme to the backend and apply it */
  save: (theme: BrandTheme) => Promise<boolean>;
  /** Apply a temporary (unsaved) palette for live preview. Pass null to revert. */
  preview: (colors: BrandColors | null) => void;
}

const BrandThemeContext = createContext<BrandThemeContextType | undefined>(undefined);

const injectCss = (css: string) => {
  let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = css;
};

const removeCss = () => {
  const el = document.getElementById(STYLE_ID);
  if (el && el.parentNode) el.parentNode.removeChild(el);
};

export const BrandThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<BrandTheme>(DEFAULT_BRAND_THEME);
  const [previewColors, setPreviewColors] = useState<BrandColors | null>(null);
  const [loading, setLoading] = useState(true);

  // Load persisted theme on mount
  useEffect(() => {
    let mounted = true;
    getBrandTheme()
      .then((stored) => {
        if (mounted) setTheme(stored);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Apply the effective CSS whenever theme or preview changes
  useEffect(() => {
    if (previewColors) {
      injectCss(buildBrandCss(previewColors));
    } else if (theme.enabled) {
      injectCss(buildBrandCss(theme.colors));
    } else {
      removeCss();
    }
  }, [theme, previewColors]);

  const preview = useCallback((colors: BrandColors | null) => {
    setPreviewColors(colors);
  }, []);

  const save = useCallback(async (next: BrandTheme) => {
    const ok = await saveBrandTheme(next);
    if (ok) {
      setTheme(next);
      setPreviewColors(null);
    }
    return ok;
  }, []);

  const value = useMemo<BrandThemeContextType>(
    () => ({
      loading,
      enabled: theme.enabled,
      colors: theme.colors,
      theme,
      save,
      preview,
    }),
    [loading, theme, save, preview]
  );

  return (
    <BrandThemeContext.Provider value={value}>
      {children}
    </BrandThemeContext.Provider>
  );
};

export const useBrandTheme = (): BrandThemeContextType => {
  const context = useContext(BrandThemeContext);
  if (!context) throw new Error('useBrandTheme must be used within a BrandThemeProvider');
  return context;
};
