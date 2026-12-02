import { createSSRApp, h, ref } from 'vue';
import {
	GQuickActions,
	GFAB,
	GNavbar,
	GNavbarMenu,
	GNavbarSubItem,
	createGradientUI
} from '../../../dist/index.mjs';

export const makeApp = (config) => {
	if (config.navbar) return makeNavbarApp(config);
	const { custom, ...props } = config;
	const app = createSSRApp({
		render: () =>
			h(
				'div',
				{
					id: 'scroll',
					style: 'position:relative;width:600px;height:500px;overflow:auto;line-height:24px'
				},
				[
					h('button', { id: 'outside' }, 'Outside'),
					h(
						GQuickActions,
						{
							icon: 'menu',
							activeIcon: 'close',
							offset: 0,
							contained: true,
							location: 'bottom-right',
							direction: 'top',
							labelPlacement: 'left',
							...props,
							options: [
								{ label: 'First action', icon: 'plus' },
								{ label: 'Second action', icon: 'plus' }
							]
						},
						custom
							? {
									trigger: ({ activatorAttrs }) =>
										h(GFAB, {
											...activatorAttrs,
											extended: true,
											label: 'Custom trigger',
											labelPlacement: 'left',
											icon: 'plus'
										})
								}
							: undefined
					)
				]
			)
	});
	app.use(createGradientUI());
	return app;
};

const makeNavbarApp = (config) => {
	const app = createSSRApp({
		setup: () => {
			const active = ref('tokens');
			const selections = ref(0);
			const options = ref([
				{
					label: 'Components',
					value: 'components',
					prependIcon: 'view-grid',
					href: '#components'
				},
				{ label: 'Tokens', value: 'tokens', appendIcon: 'palette' },
				{
					label: 'Disabled',
					value: 'disabled',
					disabled: true,
					href: '#disabled'
				},
				{
					label: 'External',
					value: 'external',
					href: '#external',
					target: '_blank'
				}
			]);
			return () =>
				h('div', [
					h('button', { id: 'outside' }, 'Outside'),
					h(
						'button',
						{
							id: 'replace',
							onClick: () => {
								options.value = [
									{ label: 'New', value: 'new' }
								];
							}
						},
						'Replace'
					),
					h('output', { id: 'active' }, active.value),
					h('output', { id: 'selections' }, selections.value),
					h(
						GNavbar,
						{
							modelValue: active.value,
							'onUpdate:modelValue': (value) => {
								active.value = value;
							},
							onSelect: () => {
								selections.value++;
							}
						},
						() =>
							h(
								GNavbarMenu,
								{
									label: 'Explore',
									options: options.value,
									closeOnSelect: config.closeOnSelect ?? true
								},
								config.slot
									? {
											dropdown: () =>
												h('ul', [
													h(GNavbarSubItem, {
														value: 'custom',
														label: 'Custom content'
													})
												])
										}
									: undefined
							)
					)
				]);
		}
	});
	app.use(createGradientUI());
	return app;
};
