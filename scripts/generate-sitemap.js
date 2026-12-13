/**
 * Generates src/sitemap.xml from the course menu definitions in const.ts and keeps
 * src/robots.txt in sync with SITE_URL from site.const.ts.
 * Run: node scripts/generate-sitemap.js   (also wired to `npm run sitemap` and `prebuild`)
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const load = (file) => {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: 'commonjs', target: 'es2019' } }).outputText;
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', js)(mod, mod.exports, () => ({}));
  return mod.exports;
};

const consts = load('src/app/shared/const/const.ts');
const site = load('src/app/shared/const/site.const.ts');
const base = site.SITE_URL;
const today = new Date().toISOString().slice(0, 10);

const urls = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/courses', priority: '0.9', changefreq: 'weekly' },
  { loc: '/playground', priority: '0.7', changefreq: 'monthly' },
  { loc: '/posts', priority: '0.6', changefreq: 'weekly' },
  { loc: '/contact', priority: '0.3', changefreq: 'yearly' },
];

const contents = [
  consts.JavaScriptContent, consts.TypescriptContent, consts.AngularContent, consts.NodeJsContent,
  consts.ExpressJsContent, consts.SequelizeContent, consts.NestJsContent,
];

for (const content of contents) {
  urls.push({ loc: `/${content.route}`, priority: '0.9', changefreq: 'weekly' });
  for (const group of content.list) {
    urls.push({ loc: `/${content.route}/v1/${group.href}`, priority: '0.7', changefreq: 'monthly' });
    for (const sub of group.sub_list) {
      urls.push({ loc: `/${content.route}/v1/${group.href}/${sub.href}`, priority: '0.8', changefreq: 'monthly' });
    }
  }
}

const seen = new Set();
const unique = urls.filter((u) => !seen.has(u.loc) && seen.add(u.loc));
const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...unique.map((u) => `  <url><loc>${base}${u.loc}</loc><lastmod>${today}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`),
  '</urlset>', ''].join('\n');

fs.writeFileSync(path.join(root, 'src/sitemap.xml'), xml);
fs.writeFileSync(path.join(root, 'src/robots.txt'), `User-agent: *\nAllow: /\nDisallow: /auth\n\nSitemap: ${base}/sitemap.xml\n`);
console.log(`sitemap.xml written with ${unique.length} URLs for ${base}`);
