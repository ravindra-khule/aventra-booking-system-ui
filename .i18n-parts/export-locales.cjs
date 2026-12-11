/**
 * Export stored translations from the backend API into frontend locale files.
 * Bundling these files makes each language work with zero runtime API calls;
 * DB translations (if the API is reachable) still layer on top at runtime.
 *
 * Usage: node .i18n-parts/export-locales.cjs <apiBaseUrl> <lang...>
 *   e.g. node .i18n-parts/export-locales.cjs http://localhost:5500 es de zh-hans
 */
const fs = require('fs');
const path = require('path');

const api = process.argv[2] || 'http://localhost:5500';
const langs = process.argv.slice(3);
const outRoot = path.join(__dirname, '..', 'src', 'i18n', 'locales');

if (!langs.length) {
  console.error('Pass at least one language code. Example: node .i18n-parts/export-locales.cjs http://localhost:5500 es');
  process.exit(1);
}

(async () => {
  for (const lang of langs) {
    const res = await fetch(`${api}/api/translations-get.php?lang=${encodeURIComponent(lang)}`);
    const json = await res.json();
    if (!json.success) {
      console.error(`${lang}: API error - ${json.error}`);
      continue;
    }
    const dir = path.join(outRoot, lang);
    fs.mkdirSync(dir, { recursive: true });
    for (const [ns, bundle] of Object.entries(json.data || {})) {
      fs.writeFileSync(path.join(dir, `${ns}.json`), JSON.stringify(bundle, null, 2) + '\n');
    }
    console.log(`${lang}: wrote ${Object.keys(json.data || {}).length} namespace files`);
  }
})();
