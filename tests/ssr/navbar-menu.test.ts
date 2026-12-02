import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it } from 'vitest';
import { GNavbar, GNavbarMenu, createGradientUI } from '../../dist/index.mjs';
import type { GNavbarSubItemOptions } from '../../dist/index.mjs';

describe('navbar menu options SSR', () => {
	it.each(['tokens', 0, false, { id: 'tokens' }])(
		'renders an active options group before the dropdown mounts (%s)',
		async (value) => {
			const options: GNavbarSubItemOptions[] = [
				{
					label: 'Tokens',
					value,
					prependIcon: 'palette',
					href: '/tokens'
				},
				{ label: 'Disabled', value: 'disabled', disabled: true }
			];
			const app = createSSRApp({
				render: () =>
					h(GNavbar, { modelValue: value }, () =>
						h(GNavbarMenu, { label: 'Explore', options })
					)
			});
			app.use(createGradientUI());
			const html = await renderToString(app);
			expect(html).toContain('g-navbar-menu_selected');
			expect(html).toContain('aria-current="page"');
			expect(html).toContain('aria-expanded="false"');
		}
	);

	it('keeps dropdown slot precedence over options', async () => {
		const app = createSSRApp({
			render: () =>
				h(GNavbar, { modelValue: 'tokens' }, () =>
					h(
						GNavbarMenu,
						{
							label: 'Explore',
							options: [{ label: 'Tokens', value: 'tokens' }]
						},
						{ dropdown: () => h('div', 'Custom content') }
					)
				)
		});
		app.use(createGradientUI());
		expect(await renderToString(app)).not.toContain(
			'g-navbar-menu_selected'
		);
	});
});
