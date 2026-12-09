/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  // The admin talks to the local Flask backend: include it in the dev server and tests,
  // leave it out of production builds unless VITE_ENABLE_ADMIN=true
  const adminEnabled = mode !== 'production' || env.VITE_ENABLE_ADMIN === 'true';

  return {
    plugins: [react(), tailwindcss()],
    define: { __ADMIN_ENABLED__: JSON.stringify(adminEnabled) },
    server: { port: 3000 },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      // No CSS processing in tests, except theme.css, which contrast.test.ts reads
      css: { include: [/styles\/theme\.css/] },
      // Playwright tests live in e2e/ and run with `npm run e2e`
      exclude: ['e2e/**', 'node_modules/**'],
    },
  };
});
