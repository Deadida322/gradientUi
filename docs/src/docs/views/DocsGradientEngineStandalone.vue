<script setup lang="ts">
	import DocsCode from '@docs/components/DocsCode.vue';

	const standaloneCode = `import {
	gradientAnimation,
	gradientCore,
	gradientEffects,
	gradientFormatters
} from '@gradient-ui/gradient-engine';

const gradient = gradientCore.createGradientModelFromColor('#704bfd', {
	recipe: 'glare',
	type: 'linear',
	direction: 135
});

const css = gradientFormatters.toCssGradient(gradient);
const shadow = gradientEffects.toGradientBoxShadow(gradient);
const filter = gradientEffects.toGradientDropShadow(gradient);
const svgDefinition = gradientFormatters.toSvgGradient(gradient, {
	id: 'brand-gradient'
});
const svgMarkup = gradientFormatters.toSvgGradientMarkup(gradient, {
	id: 'brand-gradient'
});
const svgPath = gradientFormatters.toSvgPathAnimationMarkup(gradient, {
	id: 'brand-path',
	width: 360,
	height: 160,
	strokeWidth: 12,
	duration: 3200
});
const sourceSvg = await fetch('/example.svg').then((response) => response.text());
const animatedSourceSvg = gradientFormatters.toSvgSourceAnimationMarkup(sourceSvg, gradient, {
	id: 'horse-gradient',
	strokeWidth: 1.6,
	duration: 4200,
	sourceOpacity: 0.16
});
const animation = gradientAnimation.toGradientAnimationCSS({
	selector: '.hero',
	name: 'hero-gradient-shift'
});`;

	const recipeCode = `gradientCore.createGradientModelFromColor('#704bfd', {
	recipe: 'monochrome'
});

gradientCore.createGradientModelFromColor('#704bfd', {
	recipe: 'complementary'
});

gradientCore.createGradientModelFromColor('#704bfd', {
	recipe: 'split-complementary'
});

gradientCore.createGradientModelFromColor('#704bfd', {
	recipe: 'tetradic'
});

gradientCore.createGradientModelFromColor('#704bfd', {
	recipe: 'rectangle'
});

gradientCore.createGradientModelFromColor('#704bfd', {
	recipe: 'square'
});

gradientCore.createGradientModelFromColor('#704bfd', {
	recipe: 'duotone',
	colors: ['#ff734b', '#00dab0']
});`;
</script>

<template>
	<article class="docs-page">
		<header class="docs-page__header">
			<nuxt-link
				class="docs-page__link"
				to="/docs/gradient-engine">
				Gradient engine
			</nuxt-link>
			<h1>Standalone engine</h1>
			<p>
				Build a gradient model and render it as CSS, SVG, canvas or an
				effect in any framework.
			</p>
		</header>

		<section class="docs-page__section">
			<span
				id="api-layers"
				class="docs-page__anchor"></span>
			<h2>API layers</h2>
			<p>
				The engine has two audiences. External users can stay in the
				framework-free layers and choose only the output they need.
				Gradient UI components should consume the material layer so the
				same presets drive borders, backgrounds, glow, filters and
				animation.
			</p>
			<div class="docs-page__grid">
				<div class="docs-page__tile">
					<strong>Standalone engine</strong>
					<span>
						Use core, formatters, effects and animation helpers
						directly in any UI system.
					</span>
				</div>
				<div class="docs-page__tile">
					<strong>Gradient UI material</strong>
					<span>
						Use material presets and token bundles as the source for
						library surfaces and component internals.
					</span>
				</div>
			</div>
		</section>

		<section class="docs-page__section">
			<span
				id="recipes"
				class="docs-page__anchor"></span>
			<h2>Recipes</h2>
			<p>
				Recipes define the color relationship: the classic Gradient UI
				glare, monochrome ramps, complementary pairs, analogous sets,
				triadic sets, tetrads, split-complementary pairs, rectangle and
				square harmonies, and explicit duotone gradients.
			</p>
			<docs-code
				:code="recipeCode"
				language="ts"
				title="Gradient recipes" />
		</section>

		<section class="docs-page__section">
			<span
				id="formats"
				class="docs-page__anchor"></span>
			<h2>Full formatter example</h2>
			<p>
				This example shows the complete set of formatter calls used by
				the playground blocks.
			</p>
			<docs-code
				:code="standaloneCode"
				language="ts"
				title="Gradient formats" />
		</section>
	</article>
</template>
