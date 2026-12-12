/**
 * Brand Theme - Custom brand color definitions and CSS generation
 *
 * Allows administrators to override the default brand palette
 * (Settings > Branding). The generated CSS re-colors every UI element
 * that is driven by the --color-* custom properties or the literal
 * brand-red utility classes used throughout the app.
 *
 * Surface/background/text overrides are scoped to light mode only -
 * dark mode keeps its own optimised surface palette while still
 * inheriting the brand accent colours (primary/secondary/accent/buttons),
 * so Light and Dark mode continue to work alongside custom branding.
 */

export interface BrandColors {
  /** Main CTA / link / active-state colour */
  primary: string;
  /** Secondary brand colour (tertiary buttons, footer, headings accents) */
  secondary: string;
  /** Accent colour for highlights, badges and secondary CTAs */
  accent: string;
  /** Page background (light mode) */
  background: string;
  /** Secondary page background / sections (light mode) */
  backgroundAlt: string;
  /** Card / elevated surfaces (light mode) */
  surface: string;
  /** Primary text colour (light mode) */
  textPrimary: string;
  /** Muted / secondary text colour (light mode) */
  textMuted: string;
  /** Border colour (light mode) */
  border: string;
  /** Text colour rendered on top of the primary button colour */
  buttonText: string;
}

export interface BrandTheme {
  enabled: boolean;
  colors: BrandColors;
}

/** Defaults mirror the values declared in index.css (:root) */
export const DEFAULT_BRAND_COLORS: BrandColors = {
  primary: '#ff1b00',
  secondary: '#000000',
  accent: '#f59e0b',
  background: '#ffffff',
  backgroundAlt: '#f4e6d3',
  surface: '#ffffff',
  textPrimary: '#000000',
  textMuted: '#6b7280',
  border: '#e5e7eb',
  buttonText: '#ffffff',
};

export const DEFAULT_BRAND_THEME: BrandTheme = {
  enabled: false,
  colors: DEFAULT_BRAND_COLORS,
};

const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** Normalise a hex string to #rrggbb, or null when invalid. */
export const normalizeHex = (value: string): string | null => {
  const match = HEX_RE.exec((value || '').trim());
  if (!match) return null;
  let hex = match[1].toLowerCase();
  if (hex.length === 3) {
    hex = hex.split('').map((c) => c + c).join('');
  }
  return `#${hex}`;
};

export const isValidHex = (value: string): boolean => normalizeHex(value) !== null;

/** "#rrggbb" -> [r,g,b] */
export const hexToRgb = (hex: string): [number, number, number] => {
  const n = normalizeHex(hex) || '#000000';
  return [
    parseInt(n.slice(1, 3), 16),
    parseInt(n.slice(3, 5), 16),
    parseInt(n.slice(5, 7), 16),
  ];
};

/** Lighten (positive amount) or darken (negative amount) a hex colour. amount: -1..1 */
export const shadeHex = (hex: string, amount: number): string => {
  const [r, g, b] = hexToRgb(hex);
  const target = amount >= 0 ? 255 : 0;
  const mix = Math.min(1, Math.abs(amount));
  const chan = (c: number) => Math.round(c + (target - c) * mix);
  const to2 = (c: number) => c.toString(16).padStart(2, '0');
  return `#${to2(chan(r))}${to2(chan(g))}${to2(chan(b))}`;
};

/** Merge partial stored colors over defaults, validating each hex value. */
export const sanitizeBrandColors = (input?: Partial<BrandColors> | null): BrandColors => {
  const out = { ...DEFAULT_BRAND_COLORS };
  if (!input) return out;
  (Object.keys(out) as (keyof BrandColors)[]).forEach((key) => {
    const raw = input[key];
    const normalized = raw ? normalizeHex(String(raw)) : null;
    if (normalized) out[key] = normalized;
  });
  return out;
};

export const sanitizeBrandTheme = (input: unknown): BrandTheme => {
  if (!input || typeof input !== 'object') return { ...DEFAULT_BRAND_THEME, colors: { ...DEFAULT_BRAND_COLORS } };
  const raw = input as Record<string, unknown>;
  return {
    enabled: raw.enabled === true || raw.enabled === 'true',
    colors: sanitizeBrandColors(raw.colors as Partial<BrandColors>),
  };
};

/**
 * Build the CSS that applies a brand theme.
 *
 * - Brand accent vars apply in BOTH light & dark mode.
 * - Surface/background/text/border vars apply in light mode only so the
 *   curated dark palette still works.
 * - Literal brand-red utilities (text-[#ff1b00], bg-[#ff1b00], …) and the
 *   sidebar's tinted accent classes are remapped to the custom primary colour.
 */
export const buildBrandCss = (colors: BrandColors): string => {
  const rgb = hexToRgb(colors.primary).join(' ');
  const primaryHover = shadeHex(colors.primary, -0.12);
  const secondaryHover = shadeHex(colors.secondary, 0.10);

  return `:root {
  --color-primary: ${colors.primary};
  --color-primary-hover: ${primaryHover};
  --color-secondary: ${colors.secondary};
  --color-secondary-hover: ${secondaryHover};
  --color-accent: ${colors.accent};
  --color-btn-primary-text: ${colors.buttonText};
  --brand-primary-rgb: ${rgb};
}
html:not(.dark) {
  --color-bg-primary: ${colors.background};
  --color-bg-secondary: ${colors.backgroundAlt};
  --color-surface: ${colors.surface};
  --color-surface-muted: ${colors.backgroundAlt};
  --color-text-primary: ${colors.textPrimary};
  --color-text-body: ${colors.textPrimary};
  --color-text-muted: ${colors.textMuted};
  --color-border: ${colors.border};
}
/* Literal brand-red arbitrary utilities -> custom primary */
.text-\\[\\#ff1b00\\] { color: var(--color-primary) !important; }
.bg-\\[\\#ff1b00\\] { background-color: var(--color-primary) !important; }
.border-\\[\\#ff1b00\\] { border-color: var(--color-primary) !important; }
.ring-\\[\\#ff1b00\\] { --tw-ring-color: var(--color-primary) !important; }
.bg-\\[\\#ff1b00\\].hover\\:bg-red-700:hover,
.bg-\\[\\#ff1b00\\].hover\\:bg-red-600:hover { background-color: var(--color-primary-hover) !important; }
/* Compound tinted accents (bg tint + brand text) */
.bg-red-50.text-\\[\\#ff1b00\\],
.bg-red-100.text-\\[\\#ff1b00\\] { background-color: rgb(var(--brand-primary-rgb) / 0.08) !important; }
.bg-red-50.border-\\[\\#ff1b00\\],
.bg-red-100.border-\\[\\#ff1b00\\] { background-color: rgb(var(--brand-primary-rgb) / 0.08) !important; }
/* Sidebar / nav brand accents */
aside .bg-red-50,
aside .bg-red-100 { background-color: rgb(var(--brand-primary-rgb) / 0.08) !important; }
aside .bg-red-100 .text-red-600,
aside .text-red-600.bg-red-100 { color: var(--color-primary) !important; }
/* Avatar / icon tint combos used with brand styling */
.bg-red-50.dark\\:bg-red-500\\/15 { background-color: rgb(var(--brand-primary-rgb) / 0.08) !important; }
/* Dark-mode brand accents */
.dark .dark\\:text-red-400 { color: var(--color-primary) !important; }
.dark .dark\\:bg-red-500\\/15 { background-color: rgb(var(--brand-primary-rgb) / 0.15) !important; }
.dark .dark\\:bg-red-500\\/20 { background-color: rgb(var(--brand-primary-rgb) / 0.20) !important; }`;
};
