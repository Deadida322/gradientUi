import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createMemoryHistory, createRouter } from 'vue-router';
import { describe, expect, it } from 'vitest';
import { GNavbar, createGradientUI } from '../../dist/index.mjs';
import type { GNavbarOption } from '../../dist/index.mjs';

const renderNavbar = async (options: GNavbarOption[], modelValue?: string) => {
	const router = createRouter({
		history: createMemoryHistory(),
		routes: [
			{ path: '/guide', name: 'guide', component: { render: () => null } }
		]
	});
	await router.push('/guide');
	const app = createSSRApp({
		render: () => h(GNavbar, { options, modelValue })
	});
	app.use(router);
	app.use(createGradientUI());
	return renderToString(app);
};

describe('navbar options', () => {
	it('renders RouterLink destinations and infers string values', async () => {
		const html = await renderNavbar(
			[{ label: 'Guide', to: '/guide' }],
			'/guide'
		);
		expect(html).toContain('href="/guide"');
		expect(html).toContain('g-navbar-item_selected');
		expect(html).toContain('aria-current="page"');
	});

	it('supports named routes with an explicit value', async () => {
		const html = await renderNavbar(
			[{ label: 'Guide', to: { name: 'guide' }, value: 'guide' }],
			'guide'
		);
		expect(html).toContain('href="/guide"');
		expect(html).toContain('g-navbar-item_selected');
	});

	it('selects a parent for deeply nested destinations before opening', async () => {
		const html = await renderNavbar(
			[
				{
					label: 'Resources',
					children: [
						{
							label: 'Learn',
							children: [{ label: 'Guide', to: '/guide' }]
						}
					]
				}
			],
			'/guide'
		);
		expect(html).toContain('g-navbar-menu_selected');
	});

	it('renders disabled destinations as disabled buttons', async () => {
		const html = await renderNavbar([
			{ label: 'Guide', to: '/guide', disabled: true }
		]);
		expect(html).not.toContain('href="/guide"');
		expect(html).toMatch(/<button[^>]*disabled/);
	});
});
