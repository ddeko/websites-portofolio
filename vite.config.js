import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// Multi-page build: every .html under the repo root and sites/ becomes an entry.
const root = path.resolve('.');
function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return d.name.startsWith('.') || d.name.startsWith('_') || ['node_modules', 'dist', 'public', 'tests', 'playwright-report', 'test-results', 'tools'].includes(d.name) ? [] : htmlFiles(p);
    return d.name.endsWith('.html') ? [p] : [];
  });
}
const input = Object.fromEntries(
  htmlFiles(root).map((f) => [path.relative(root, f).replace(/\\/g, '/').replace(/\.html$/, ''), f])
);

// Unknown page URLs get a designed 404 with a real 404 status (preview): the matching site's
// 404.html under /sites/<slug>/, otherwise the hub's 404.html. Asset URLs (with an extension
// other than .html) fall through to Vite.
function siteNotFound() {
  const handler = (dir) => (req, res, next) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    const isPage = url.endsWith('/') || url.endsWith('.html') || !path.basename(url).includes('.');
    const file = path.join(dir, url.endsWith('/') ? url + 'index.html' : url);
    if (!isPage || (fs.existsSync(file) && fs.statSync(file).isFile()) || fs.existsSync(path.join(file, 'index.html'))) return next();
    const m = url.match(/^\/sites\/([^/]+)\//);
    const siteNf = m && path.join(dir, 'sites', m[1], '404.html');
    const notFound = siteNf && fs.existsSync(siteNf) ? siteNf : path.join(dir, '404.html');
    if (!fs.existsSync(notFound)) return next();
    res.statusCode = 404; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(fs.readFileSync(notFound));
  };
  return {
    name: 'site-404',
    configurePreviewServer(server) { server.middlewares.use(handler(path.resolve('dist'))); },
  };
}

// robots.txt + sitemap.xml for every public page. Set SITE_URL to the deployed origin.
const SITE_URL = (process.env.SITE_URL || 'https://showcase.example').replace(/\/$/, '');
const PRIVATE = /(^|\/)(404|cart|checkout|payment|order|orders)$/;
function seoFiles() {
  return {
    name: 'seo-files',
    generateBundle() {
      const pages = Object.keys(input).filter((k) => !PRIVATE.test(k) && !k.includes('/_'))
        .map((k) => `${SITE_URL}/${k.replace(/(^|\/)index$/, '$1')}${k.endsWith('index') ? '' : '.html'}`).sort();
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`;
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nDisallow: /sites/*/checkout.html\nDisallow: /sites/*/payment.html\n\nSitemap: ${SITE_URL}/sitemap.xml\n` });
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [siteNotFound(), seoFiles()],
  build: { rollupOptions: { input }, outDir: 'dist', emptyOutDir: true },
  server: { port: 5173 },
  preview: { port: 4400 },
});
