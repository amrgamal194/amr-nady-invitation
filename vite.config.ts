import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the site works both locally and at a GitHub Pages sub-path
  // (https://<user>.github.io/<repo>/) without hardcoding the repository name.
  base: './',
  server: { host: true },
});
