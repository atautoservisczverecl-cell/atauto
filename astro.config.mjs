import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Jediná mapa webu na /sitemap.xml. @astrojs/sitemap vytváří sitemap-index.xml + sitemap-0.xml;
// dvě mapy se stejnými URL hlásí SEO audit jako „Page in multiple sitemaps“, proto je po buildu sloučíme.
const singleSitemap = () => ({
  name: 'single-sitemap',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const out = fileURLToPath(dir);
      if (existsSync(out + 'sitemap-1.xml')) return; // víc než 45 000 URL → nechat index
      if (existsSync(out + 'sitemap-0.xml')) renameSync(out + 'sitemap-0.xml', out + 'sitemap.xml');
      rmSync(out + 'sitemap-index.xml', { force: true });
    },
  },
});

export default defineConfig({
  site: 'https://www.atautoservis.cz',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [sitemap({ filter: (p) => !p.includes('/dekujeme/') && !p.includes('/administrace/') }), singleSitemap()],
  compressHTML: true,
});
