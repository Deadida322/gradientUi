<script setup lang="ts">
	import DocsCode from '@docs/components/DocsCode.vue';
	import { gradientEnginePages } from '@docs/data/gradientEngine';

	const workflowCode = `import {
	gradientCore,
	gradientEffects,
	gradientFormatters,
	gradientMaterial
} from '@gradient-ui/core/theme';

const model = gradientCore.createGradientModelFromColor('#704bfd', {
	recipe: 'glare',
	type: 'linear',
	direction: 135
});

const css = gradientFormatters.toCssGradient(model);
const filter = gradientEffects.toGradientMorphFilterMarkup({
	id: 'hero-morph',
	preset: 'soft'
});

const materialTokens = gradientMaterial.createGradientTokens('#704bfd', {
	recipes: ['glare', 'soft', 'mesh'],
	effects: true,
	animations: true
});`;
</script>

<template>
	<article class="docs-page">
		<header class="docs-page__header">
			<h1>Gradient engine</h1>
			<p>
				The gradient engine turns one seed or a small color set into CSS
				gradients, glow shadows, drop shadows, SVG definitions and
				animation helpers.
			</p>
		</header>

		<section class="docs-page__section">
			<span
				id="topics"
				class="docs-page__anchor"></span>
			<h2>Explore the engine</h2>
			<div class="docs-page__grid">
				<div
					v-for="page in gradientEnginePages.slice(1)"
					:key="page.to"
					class="docs-page__tile">
					<h3>
						<nuxt-link
							class="docs-page__link"
							:to="page.to"
							>{{ page.label }}</nuxt-link
						>
					</h3>
					<p>{{ page.description }}</p>
				</div>
			</div>
		</section>

		<section class="docs-page__section">
			<span
				id="overview"
				class="docs-page__anchor"></span>
			<h2>What it generates</h2>
			<p>
				The engine starts with a model and then projects it into the
				format your surface needs: CSS backgrounds, shadows, filters,
				SVG paint servers, source SVG animations, canvas gradients and
				gooey morph backgrounds. The API is split into framework-free
				engine namespaces and a Gradient UI material namespace.
			</p>
			<div class="docs-page__grid">
				<div class="docs-page__tile">
					<strong>Core</strong>
					<span>
						Seed, recipes, presets, model creation and shared types.
					</span>
				</div>
				<div class="docs-page__tile">
					<strong>Formatters</strong>
					<span>CSS gradients, SVG markup and canvas gradients.</span>
				</div>
				<div class="docs-page__tile">
					<strong>Effects</strong>
					<span>Box-shadow, drop-shadow and SVG morph filters.</span>
				</div>
				<div class="docs-page__tile">
					<strong>Animation</strong>
					<span>
						Background shift, pulse, rotate and hue-rotate CSS.
					</span>
				</div>
				<div class="docs-page__tile">
					<strong>Material</strong>
					<span>
						Gradient UI tokens, preset bundles, effects and CSS
						vars.
					</span>
				</div>
			</div>
		</section>

		<section class="docs-page__section">
			<span
				id="workflow"
				class="docs-page__anchor"></span>
			<h2>Workflow</h2>
			<p>
				Create a model once, then pass it to the formatter or effect you
				need. Use <code>gradientMaterial</code> only when the result is
				meant to feed Gradient UI themes, materials or components.
			</p>
			<docs-code
				:code="workflowCode"
				language="ts"
				title="Layered API" />
		</section>
	</article>
</template>
