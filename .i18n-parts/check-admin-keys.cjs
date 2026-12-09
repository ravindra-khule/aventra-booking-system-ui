const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? walk(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
const dirs = [
  path.join(root, 'pages/admin'),
  path.join(root, 'src/features'),
  path.join(root, 'components'),
];
const files = dirs.flatMap(walk).filter(f => !f.includes(path.join('pages', 'admin', 'settings')));
const re = /\bt\(\s*['"`]([^'"`]+?)['"`]/g;
const keys = new Set();
for (const f of files) {
  const c = fs.readFileSync(f, 'utf8'); let m;
  while (m = re.exec(c)) {
    let k = m[1];
    if (k.includes('${')) continue;            // dynamic template
    const nsMatch = k.match(/^([a-zA-Z]+):(.+)$/);
    if (nsMatch) {
      if (nsMatch[1] !== 'admin') continue;    // other namespace
      k = nsMatch[2];                          // strip admin: prefix
    }
    if (!/^[a-zA-Z][a-zA-Z0-9_.]*$/.test(k)) continue;
    keys.add(k);
  }
}
const get = (o, k) => k.split('.').reduce((x, p) => x?.[p], o);
for (const lang of ['en', 'sv']) {
  const admin = JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/locales', lang, 'admin.json'), 'utf8'));
  const missing = [...keys].filter(k => {
    const v = get(admin, k);
    return v === undefined || (typeof v === 'object' && v !== null && !Array.isArray(v));
  }).filter(k =>
    get(admin, k + '_one') === undefined &&
    get(admin, k + '_other') === undefined &&
    get(admin, k + '_many') === undefined);
  console.log(lang + ': admin keys checked ' + keys.size + ', missing ' + missing.length);
  missing.forEach(k => console.log('  MISSING:', k));
}
