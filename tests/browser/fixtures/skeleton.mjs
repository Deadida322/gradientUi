import '/src/style.scss';
import { createApp, h, ref } from 'vue';
import { GSkeleton, createGradientUI } from '/src/index.ts';

const loading = ref(true);
const app = createApp({
	render: () =>
		h(
			'main',
			{ style: 'padding:32px;display:grid;gap:24px;max-width:640px' },
			[
				h('h1', 'Skeleton'),
				h(GSkeleton, {
					width: '75%',
					ariaLabel: 'Loading title',
					'data-testid': 'standard'
				}),
				h(GSkeleton, {
					variant: 'morph',
					shape: 'rect',
					height: 200,
					'data-testid': 'morph'
				}),
				h(GSkeleton, { variant: 'morph', shape: 'circle', width: 80 }),
				h(GSkeleton, {
					variant: 'morph',
					animated: false,
					height: 24,
					'data-testid': 'static'
				}),
				h(
					'button',
					{
						onClick: () => {
							loading.value = !loading.value;
						}
					},
					'Toggle loading'
				),
				h(
					GSkeleton,
					{ loading: loading.value, 'data-testid': 'switch' },
					() => h('p', 'Ready')
				)
			]
		)
});
app.use(createGradientUI());
app.mount('#app');
window.ready = true;
