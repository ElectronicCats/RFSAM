import { defineConfig } from 'astro/config';

export default defineConfig({
  // Served from the apex domain on Firebase Hosting (see firebase.json), so no base path.
  site: 'https://rfsam.org',
});
