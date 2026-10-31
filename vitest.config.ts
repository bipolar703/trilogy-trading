import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/test/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['e2e/**', 'node_modules/**'],
    setupFiles: ['./src/test/setup.ts'],
    // Stub API keys so services always fall through to mock-data path in tests
    env: {
      VITE_ALPHA_VANTAGE_KEY: '',
      VITE_FRED_API_KEY: '',
    },
    coverage: {
      provider: 'v8',
      // All app code, not just services — a services-only scope reported ~79%
      // while every component, page and hook went unmeasured.
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/**/*.d.ts'],
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
})
