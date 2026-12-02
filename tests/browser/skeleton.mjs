import assert from 'node:assert/strict';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../../', import.meta.url));
const server = await createServer({
	configFile: false,
	root,
	appType: 'custom',
	logLevel: 'error',
	plugins: [vue()],
	css: { preprocessorOptions: { scss: { api: 'modern-compiler' } } },
	resolve: {
		alias: {
			'@': `${root}src`,
			'@gradient-ui/gradient-engine': `${root}packages/gradient-engine/src`
		}
	},
	server: { host: '127.0.0.1', port: 0 }
});
server.middlewares.use(async (req, res, next) => {
	if (req.url !== '/skeleton') return next();
	res.setHeader('Content-Type', 'text/html');
	res.end(
		await server.transformIndexHtml(
			req.url,
			'<!doctype html><html><head><link rel="icon" href="data:,"></head><body><div id="app"></div><script type="module" src="/tests/browser/fixtures/skeleton.mjs"></script></body></html>'
		)
	);
});
await server.listen();
const browser = await chromium.launch({
	channel: process.env.PLAYWRIGHT_CHANNEL || undefined
});
try {
	const page = await browser.newPage({
		viewport: { width: 900, height: 800 }
	});
	const errors = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.goto(`${server.resolvedUrls.local[0]}skeleton`);
	await page.waitForFunction(() => window.ready);
	const morph = page.getByTestId('morph');
	assert.ok((await morph.locator('.g-skeleton__blob').count()) >= 2);
	const blob = morph.locator('.g-skeleton__blob').first();
	assert.match(
		await blob.evaluate((el) => getComputedStyle(el).animationName),
		/^g-gradient-morph/
	);
	assert.equal(await blob.evaluate((el) => el.getAnimations().length), 1);
	assert.equal(
		await morph
			.locator('.g-skeleton__blobs')
			.evaluate((el) => getComputedStyle(el).filter),
		'blur(28px)'
	);
	assert.equal(
		await page
			.getByTestId('static')
			.locator('.g-skeleton__blob')
			.first()
			.evaluate((el) => getComputedStyle(el).animationName),
		'none'
	);
	assert.match(
		await page
			.getByTestId('standard')
			.evaluate((el) => getComputedStyle(el).animationName),
		/^g-skeleton-pulse/
	);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	assert.equal(
		await blob.evaluate((el) => getComputedStyle(el).animationName),
		'none'
	);
	assert.equal(
		await page
			.getByTestId('standard')
			.evaluate((el) => getComputedStyle(el).animationName),
		'none'
	);
	await page.getByRole('button', { name: 'Toggle loading' }).click();
	assert.equal(await page.getByTestId('switch').count(), 0);
	assert.equal(await page.getByText('Ready', { exact: true }).count(), 1);
	assert.deepEqual(errors, []);
	console.log(
		'Skeleton: animations, blur, reduced motion and content replacement passed.'
	);
} finally {
	await browser.close();
	await server.close();
}
