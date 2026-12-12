# Custom Brand Theme & Color Customization

## Overview
Administrators can now customize the booking system's appearance with their own
brand colors from **Admin > Settings > Branding** (`/admin/settings/branding`).
Custom colors apply dynamically across the whole UI and work alongside the
existing Light Mode / Dark Mode toggle.

## Architecture

### Data model (`src/shared/config/brandTheme.ts`)
- `BrandColors` — 10 configurable colors: `primary`, `secondary`, `accent`,
  `buttonText`, `background`, `backgroundAlt`, `surface`, `textPrimary`,
  `textMuted`, `border`.
- `BrandTheme` — `{ enabled: boolean; colors: BrandColors }`.
- `DEFAULT_BRAND_COLORS` — mirrors the values declared in `index.css` `:root`.
- `buildBrandCss(colors)` — generates the override stylesheet:
  - accent vars (`--color-primary`, `--color-secondary`, `--color-accent`,
    `--color-btn-primary-text`, derived hovers, `--brand-primary-rgb`) apply in
    **both** light and dark mode;
  - surface/text/border vars are scoped to `html:not(.dark)` so dark mode keeps
    its optimized contrast palette;
  - literal brand-red Tailwind utilities (`text-[#ff1b00]`, `bg-[#ff1b00]`,
    `border-[#ff1b00]`, `ring-[#ff1b00]`) and the sidebar's tinted accent
    classes (`bg-red-50/100`, `dark:text-red-400`, `dark:bg-red-500/15|20`)
    are remapped to the custom primary color. Semantic error-state reds
    (`text-red-600`, `bg-red-50` in alerts, etc.) are intentionally untouched.

### Persistence (`src/shared/services/branding.service.ts`)
- Stored as a JSON payload in the existing `settings` table under
  category `Branding`, key `theme`, via the generic
  `settings-get.php` / `settings-update.php` endpoints.
- The upsert in `settings-update.php` creates the key automatically —
  no migration required.

### Runtime application (`src/shared/context/BrandThemeContext.tsx`)
- `BrandThemeProvider` (mounted inside `ThemeProvider` in `App.tsx`) loads the
  stored theme once on mount and injects the generated CSS into a
  `<style id="aventra-brand-theme">` tag in `<head>`.
- `preview(colors)` applies a temporary unsaved palette (live preview);
  `preview(null)` reverts.
- `save(theme)` persists via the settings API and applies the result.

### Admin UI (`pages/admin/settings/BrandSettings.tsx`)
- Enable/disable toggle for custom brand colors.
- Color picker + HEX input per color field.
- Two sections: accent colors (apply in both modes) and
  surfaces/text/borders (light mode only).
- Live preview panel that always reflects the draft palette, plus a
  "Preview on site" toggle that temporarily applies the draft colors
  across the entire UI until save or navigation away.
- "Load sample palette" fills the example `#1E40AF / #F59E0B / #10B981` colors.
- "Reset to default" reverts to the original Light/Dark theme.

## New CSS variables (`index.css`)
- `--color-accent`, `--color-secondary-hover`, `--color-btn-primary-text`,
  `--brand-primary-rgb` (RGB channels for `rgb(var(--brand-primary-rgb) / a)`).
- Utilities: `.text-accent`, `.bg-accent`, `.border-accent`.
- `.btn-primary` text color now uses `--color-btn-primary-text`; its hover
  shadow uses `--brand-primary-rgb`.
- `.btn-tertiary:hover` uses `--color-secondary-hover`.

## Component cleanup
All previously hardcoded `#ff1b00` / `rgba(255,27,0,*)` inline styles were
replaced with `var(--color-primary)` /
`rgb(var(--brand-primary-rgb) / a)` in:
`Sidebar` (via CSS remap), `MobileSidebar` (via CSS remap), `AdminLayout`,
`AdminSearch`, `AdminDashboard`, `Home`, `TourDetails`, `TeamMembersManager`,
`GuidesManager`, `LanguageSettings`, `TranslationEditor`, `LanguageSwitcher`.

## i18n
- `admin:branding` menu label added to all 5 locales (en, sv, es, de, zh).
- Full `branding.*` section added to each locale's `settings.json`.

## Behavior notes
- Branding disabled (default): the app looks exactly as before.
- Dark mode + branding: accent colors follow the brand, surfaces keep the
  curated dark palette for readable contrast.
- Preview never touches the backend until "Save changes" is clicked.
