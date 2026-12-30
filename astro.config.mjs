import { defineConfig } from 'astro/config';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SITE = 'https://rfsam.org';

// Writes sitemap.xml from the list of pages Astro actually built, so it cannot drift.
const sitemap = {
  name: 'rfsam-sitemap',
  hooks: {
    'astro:build:done': ({ dir, pages }) => {
      const urls = pages
        .map((p) => `${SITE}/${p.pathname}`)
        .sort()
        .map((u) => `  <url><loc>${u}</loc></url>`)
        .join('\n');
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
      writeFileSync(fileURLToPath(new URL('sitemap.xml', dir)), xml);
    },
  },
};

export default defineConfig({
  // Served from the apex domain on Firebase Hosting (see firebase.json), so no base path.
  site: SITE,
  integrations: [sitemap],
});
