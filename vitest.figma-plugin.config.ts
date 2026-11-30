import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: { include: ['tests/figma-plugin/**/*.test.ts'] }
});
