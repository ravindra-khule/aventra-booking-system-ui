const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? walk(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
const files = walk(path.join(root, 'pages/admin/settings'));
const keys = new Set();
const re = /\bt\(\s*['"]([a-zA-Z]+\.[a-zA-Z0-9_.]+)['"]/g;
for (const f of files) {
  const c = fs.readFileSync(f, 'utf8'); let m;
  while (m = re.exec(c)) {
    if (/^(company|payment|logs|roles|users|email)\./.test(m[1])) keys.add(m[1]);
  }
}
const get = (o, k) => k.split('.').reduce((x, p) => x?.[p], o);
for (const lang of ['en', 'sv']) {
  const settings = JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/locales', lang, 'settings.json'), 'utf8'));
  const missing = [...keys].filter(k => {
    const v = get(settings, k);
    return v === undefined || (typeof v === 'object' && v !== null);
  }).filter(k =>
    get(settings, k + '_one') === undefined &&
    get(settings, k + '_other') === undefined &&
    get(settings, k + '_many') === undefined);
  console.log(lang + ': static keys ' + keys.size + ', missing ' + missing.length);
  missing.forEach(k => console.log('  MISSING:', k));
}
const dyn = new Set();
const re2 = /\bt\(\s*[`']([a-zA-Z]+\.[a-zA-Z0-9_.]*\$\{)/g;
for (const f of files) {
  const c = fs.readFileSync(f, 'utf8'); let m;
  while (m = re2.exec(c)) dyn.add(m[1]);
}
console.log('dynamic key prefixes:', [...dyn].join(', '));
