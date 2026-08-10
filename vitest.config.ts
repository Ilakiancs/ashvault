import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  test: {
    // src/lib holds the pure logic — the only code that needs coverage.
    include: ['src/lib/**/*.test.ts'],
    environment: 'node',
  },
});
