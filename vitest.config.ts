import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/test/**/*.{test,spec}.ts'],
    exclude: ['e2e/**', 'node_modules/**'],
    setupFiles: ['./src/test/setup.ts'],
    // Stub API keys so services always fall through to mock-data path in tests
    env: {
      VITE_ALPHA_VANTAGE_KEY: '',
      VITE_FRED_API_KEY: '',
      VITE_GEMINI_API_KEY: 'test-gemini-key',
    },
    coverage: {
      provider: 'v8',
      include: ['src/services/**/*.ts'],
      exclude: ['src/test/**'],
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
})
