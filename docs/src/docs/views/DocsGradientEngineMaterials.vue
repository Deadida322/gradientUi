<script setup lang="ts">
	import DocsCode from '@docs/components/DocsCode.vue';
	import { GGradientMaterial } from '@/components';

	const materialCode = `import { gradientMaterial } from '@gradient-ui/core/theme';

const preset = gradientMaterial.createGradientPreset('#704bfd', 'glare', {
	effects: true,
	animations: true,
	shadow: {
		layers: 2,
		blur: 18,
		opacity: 0.24
	},
	animation: {
		preset: 'shift',
		duration: 7200
	}
});

const tokens = gradientMaterial.createGradientTokens('#704bfd', {
	recipes: ['glare', 'soft', 'mesh'],
	effects: true,
	animations: true,
	morph: {
		preset: 'liquid',
		blobCount: 6
	}
});

const material = gradientMaterial.createGradientMaterial('#704bfd', {
	recipe: 'glare',
	effects: true,
	animations: true
});

// SSR-safe structured output:
material.id;
material.className;
material.style;
material.cssVars;
material.cssText;
material.keyframes;`;

	const materialContractCode = `import { createGradientMaterial } from '@gradient-ui/gradient-engine/material';

const surfaceMaterial = createGradientMaterial('#704bfd', {
	recipe: 'glare',
	effects: true,
	animations: true,
	shadow: {
		layers: 2,
		blur: 14,
		y: 6,
		spread: -3,
		opacity: 0.24
	},
	dropShadow: {
		layers: 2,
		blur: 14,
		y: 6,
		opacity: 0.36
	}
});

// Vue, React and SSR adapters can consume this shape.
const className = surfaceMaterial.className;
const inlineStyle = surfaceMaterial.style;
const cssVars = surfaceMaterial.cssVars;
const criticalCss = surfaceMaterial.cssText;`;
</script>

<template>
	<article class="docs-page">
		<header class="docs-page__header">
			<nuxt-link
				class="docs-page__link"
				to="/docs/gradient-engine">
				Gradient engine
			</nuxt-link>
			<h1>Material integration</h1>
			<p>Generate tokens, effects and styles for Gradient UI surfaces.</p>
		</header>

		<section class="docs-page__section">
			<span
				id="material-integration"
				class="docs-page__anchor"></span>
			<h2>Material integration</h2>
			<p>
				The material layer is the contract between the pure engine and
				Gradient UI components. It should be the single place that
				decides which recipe, shadow, morph filter, animation and CSS
				variables a material surface receives.
			</p>
			<p>
				Use <code>@gradient-ui/gradient-engine</code> directly in React,
				vanilla or another UI library. Gradient UI re-exports the same
				engine through <code>@gradient-ui/core/theme</code> as a
				compatibility facade.
			</p>
			<div class="docs-gradient-engine__material-preview">
				<g-gradient-material
					color="deep-purple"
					:padding="16"
					:border-radius="12">
					Filled material
				</g-gradient-material>
				<g-gradient-material
					variant="outlined"
					color="pink"
					:padding="16"
					:border-width="2"
					:border-radius="12">
					Transparent material
				</g-gradient-material>
				<g-gradient-material
					variant="outlined"
					color="cyan"
					placement="right"
					:padding="16"
					:border-width="3"
					:border-radius="12"
					glow>
					Directional material
				</g-gradient-material>
				<g-gradient-material
					variant="glass"
					color="deep-purple"
					:padding="16"
					:border-width="2"
					:border-radius="12"
					:backdrop-blur="8">
					Glass material
				</g-gradient-material>
			</div>
			<p>
				<code>GGradient</code>, action materials and
				<code>GGradientMaterial</code> now consume the same material
				contract. Remaining surface components can migrate incrementally
				without changing the border implementation.
			</p>
			<docs-code
				:code="materialCode"
				language="ts"
				title="Material tokens" />
			<docs-code
				:code="materialContractCode"
				language="ts"
				title="Component material contract" />
		</section>
	</article>
</template>

<style scoped lang="scss">
	.docs-gradient-engine__material-preview {
		display: flex;
		flex-wrap: wrap;
		gap: var(--g-token-space-4);

		padding: var(--g-token-space-5);
		border-radius: var(--g-token-radius-lg);

		background-color: var(--g-token-color-surface);
		background-image:
			linear-gradient(
				45deg,
				color-mix(
						in srgb,
						var(--g-token-color-primary) 16%,
						transparent
					)
					25%,
				transparent 25%
			),
			linear-gradient(
				-45deg,
				color-mix(
						in srgb,
						var(--g-token-color-primary) 16%,
						transparent
					)
					25%,
				transparent 25%
			),
			linear-gradient(
				45deg,
				transparent 75%,
				color-mix(
						in srgb,
						var(--g-token-color-primary) 16%,
						transparent
					)
					75%
			),
			linear-gradient(
				-45deg,
				transparent 75%,
				color-mix(
						in srgb,
						var(--g-token-color-primary) 16%,
						transparent
					)
					75%
			);
		background-position:
			0 0,
			0 12px,
			12px -12px,
			-12px 0;
		background-size: 24px 24px;
	}
</style>
