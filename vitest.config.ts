/**
 * vitest.config.ts — Vitest configuration for unit tests.
 * Uses jsdom for component tests and exposes Vitest globals.
 * Does NOT configure Vite build behaviour (see vite.config.ts).
 */
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    css: false,
  },
});
