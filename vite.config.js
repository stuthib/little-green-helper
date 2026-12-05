import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the site work from any GitHub Pages address (e.g. /repo-name/).
export default defineConfig({
  plugins: [react()],
  base: './',
});
