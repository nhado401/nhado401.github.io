import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nhado401.github.io',
  // Addresses from the previous website, so shared links keep working.
  redirects: {
    '/Experience': '/#att',
    '/Project': '/#notes',
    '/My Notes': '/#notes',
    '/Saved': '/',
    '/archive': '/',
  },
});
