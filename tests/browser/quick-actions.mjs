import assert from 'node:assert/strict';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../../', import.meta.url));
const fixture = '/tests/browser/fixtures/quick-actions.mjs';
const server = await createServer({
	configFile: false,
	appType: 'custom',
	root,
	logLevel: 'error',
	ssr: { noExternal: ['@material/material-color-utilities'] },
	css: { preprocessorOptions: { scss: { api: 'modern-compiler' } } },
	plugins: [vue()],
	resolve: {
		alias: {
			'@': `${root}src`,
			'@gradient-ui/gradient-engine': `${root}packages/gradient-engine/src`
		}
	},
	server: { host: '127.0.0.1', port: 0 }
});
server.middlewares.use(async (req, res, next) => {
	if (!req.url.startsWith('/fixture?')) return next();
	try {
		const config = JSON.parse(
			new URL(req.url, 'http://localhost').searchParams.get('config')
		);
		const { makeApp } = await server.ssrLoadModule(fixture);
		const { renderToString } = await server.ssrLoadModule(
			'vue/server-renderer'
		);
		const html = await renderToString(makeApp(config));
		res.setHeader('Content-Type', 'text/html');
		res.end(
			await server.transformIndexHtml(
				req.url,
				`<!doctype html><html><head><link rel="icon" href="data:,"></head><body><div id="app">${html}</div><script type="module">
import '/dist/style.css';
import { makeApp } from '${fixture}';
makeApp(${JSON.stringify(config)}).mount('#app');
window.ready = true;
</script></body></html>`
			)
		);
	} catch (error) {
		next(error);
	}
});
await server.listen();
const browser = await chromium.launch({
	channel: process.env.PLAYWRIGHT_CHANNEL || undefined
});
try {
	const page = await browser.newPage({
		viewport: { width: 1000, height: 900 }
	});
	const errors = [];
	page.on('pageerror', (error) => errors.push(error.message));
	page.on('console', (message) => {
		const text = message.text();
		// Client-built SFC useCssVars adds styles during hydration. Vue reports
		// these existing style-only differences even when both printed styles match.
		const styles =
			/rendered on server: style="([^"]*)"[\s\S]*expected on client: style="([^"]*)"/.exec(
				text
			);
		if (styles && styles[1] === styles[2]) return;
		if (text === 'Hydration completed but contains mismatches.') return;
		// Existing GDropdown forwards its trigger props to BaseFloating's fragment.
		if (
			text.includes(
				'Extraneous non-props attributes (closeOnContentClick, openOnClick, openOnHover, openOnFocus, activatorFullWidth, triggerFullWidth)'
			) &&
			text.includes('at <BaseFloating')
		)
			return;
		if (message.type() === 'warning' || message.type() === 'error')
			errors.push(text);
	});
	const load = async (config) => {
		await page.goto(
			`http://127.0.0.1:${server.httpServer.address().port}/fixture?config=${encodeURIComponent(JSON.stringify(config))}`
		);
		await page.waitForFunction(() => window.ready);
	};
	const geometry = () =>
		page.locator('#scroll').evaluate((el) => {
			const squircle = el.querySelector('.g-fab__squircle');
			const svg = squircle.querySelector('svg');
			const rect = el.getBoundingClientRect();
			const button = el
				.querySelector('.g-quick-actions__trigger .g-fab')
				.getBoundingClientRect();
			return {
				width: el.scrollWidth - el.clientWidth,
				height: el.scrollHeight - el.clientHeight,
				right: rect.right - button.right,
				squircleOverflow: squircle.scrollHeight - squircle.clientHeight,
				svgHeight: svg.getBoundingClientRect().height,
				squircleHeight: squircle.getBoundingClientRect().height
			};
		});
	if (!process.env.NAVBAR_ONLY) {
		for (const custom of [false, true]) {
			await load({ custom });
			// Recreate each original defect independently to identify the actual geometry.
			const original = await page.addStyleTag({
				content:
					'.g-quick-actions__container { display:block !important } .g-quick-actions__underlay { inset:-20px !important } .squircle__svg { display:inline !important }'
			});
			console.log('Original geometry', custom, await geometry());
			await original.evaluate((el) => el.remove());
			const inlineSvg = await page.addStyleTag({
				content: '.squircle__svg { display:inline !important }'
			});
			assert.ok((await geometry()).squircleOverflow > 0);
			assert.ok((await geometry()).height > 0);
			await inlineSvg.evaluate((el) => el.remove());
			const closed = await geometry();
			assert.equal(closed.width, 0);
			assert.equal(closed.height, 0);
			assert.equal(closed.right, 0);
			assert.equal(closed.squircleOverflow, 0);
			assert.equal(closed.svgHeight, closed.squircleHeight);
			await page.locator('.g-quick-actions__trigger button').click();
			await page.waitForTimeout(500);
			assert.equal((await geometry()).width, 0);
			assert.equal((await geometry()).height, 0);
			await page.locator('#outside').click();
			await page.waitForTimeout(400);
			assert.equal(
				await page.locator('.g-quick-actions__list').count(),
				0
			);
			await page.locator('.g-quick-actions__trigger button').focus();
			await page.keyboard.press('Space');
			await page.locator('.g-quick-actions__list').waitFor();
			await page.keyboard.press('Escape');
			await page.waitForTimeout(400);
			assert.equal(
				await page.locator('.g-quick-actions__list').count(),
				0
			);
		}
		for (const location of [
			'top-left',
			'top-center',
			'top-right',
			'bottom-left',
			'bottom-center',
			'bottom-right'
		]) {
			for (const direction of ['top', 'bottom', 'left', 'right']) {
				for (const contained of [true, false]) {
					await load({
						location,
						direction,
						contained,
						offset: 180,
						defaultOpen: true
					});
					await page.waitForTimeout(400);
					const list = page.locator('.g-quick-actions__list');
					assert.equal(await list.count(), 1);
					assert.equal(
						await list.evaluate(
							(el) => getComputedStyle(el).overflow
						),
						'visible'
					);
					const listBox = await list.boundingBox();
					const triggerBox = await page
						.locator('.g-quick-actions__trigger')
						.boundingBox();
					if (direction === 'top')
						assert.ok(listBox.y + listBox.height < triggerBox.y);
					if (direction === 'bottom')
						assert.ok(listBox.y > triggerBox.y + triggerBox.height);
					if (direction === 'left')
						assert.ok(listBox.x + listBox.width < triggerBox.x);
					if (direction === 'right')
						assert.ok(listBox.x > triggerBox.x + triggerBox.width);
					assert.equal(
						await page
							.locator('body > .g-quick-actions__container')
							.count(),
						contained ? 0 : 1
					);
				}
			}
		}
		assert.deepEqual(errors, []);
	}
	for (const closeOnSelect of [true, false]) {
		await load({ navbar: true, closeOnSelect });
		const trigger = page.getByRole('menuitem', { name: 'Explore' });
		assert.equal(await trigger.getAttribute('aria-current'), 'page');
		await trigger.focus();
		const tokens = page.getByRole('menuitem', { name: 'Tokens' });
		await tokens.waitFor();
		assert.equal(await tokens.getAttribute('aria-current'), 'page');
		assert.equal(
			await page.getByRole('menuitem', { name: 'Disabled' }).isDisabled(),
			true
		);
		assert.equal(
			await page
				.getByRole('menuitem', { name: 'External' })
				.getAttribute('rel'),
			'noopener noreferrer'
		);
		const components = page.getByRole('menuitem', { name: 'Components' });
		assert.equal(await components.getAttribute('href'), '#components');
		await components.click();
		assert.equal(await page.locator('#active').textContent(), 'components');
		assert.equal(await page.locator('#selections').textContent(), '1');
		assert.equal(
			await trigger.getAttribute('aria-expanded'),
			String(!closeOnSelect)
		);
		assert.ok(page.url().endsWith('#components'));
		await trigger.focus();
		await page.getByRole('menuitem', { name: 'Tokens' }).focus();
		await page.keyboard.press('Enter');
		assert.equal(await page.locator('#active').textContent(), 'tokens');
		assert.equal(await page.locator('#selections').textContent(), '2');
		await page.getByRole('button', { name: 'Outside' }).click();
		await page.locator('#replace').click();
		assert.equal(await trigger.getAttribute('aria-current'), null);
		await trigger.focus();
		await page
			.getByRole('menuitem', { name: 'New', exact: true })
			.waitFor();
		assert.equal(
			await page.getByRole('menuitem', { name: 'Tokens' }).count(),
			0
		);
	}
	await load({ navbar: true, slot: true });
	await page.getByRole('menuitem', { name: 'Explore' }).focus();
	await page.getByRole('menuitem', { name: 'Custom content' }).click();
	assert.equal(await page.locator('#active').textContent(), 'custom');
	assert.equal(
		await page.getByRole('menuitem', { name: 'Components' }).count(),
		0
	);
	assert.deepEqual(errors, []);
	console.log(
		process.env.NAVBAR_ONLY
			? 'Navbar options, interaction, SSR and hydration checks passed'
			: 'Quick actions overflow and navbar options, interaction, SSR and hydration checks passed'
	);
} finally {
	await browser.close();
	await server.close();
}
