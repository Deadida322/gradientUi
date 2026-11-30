<script setup lang="ts">
	import PlaygroundGradientEngine from '@playground/PlaygroundGradientEngine.vue';
</script>

<template>
	<article class="docs-page">
		<header class="docs-page__header">
			<nuxt-link
				class="docs-page__link"
				to="/docs/gradient-engine">
				Gradient engine
			</nuxt-link>
			<h1>Gradient playground</h1>
			<p>
				Experiment with gradients, effects and animation, then inspect
				the generated output.
			</p>
		</header>

		<section class="docs-page__section">
			<span
				id="playground"
				class="docs-page__anchor"></span>
			<h2>Interactive playground</h2>
			<p>
				Tune the model, inspect the visible result, then open generated
				output and source snippets inside each block.
			</p>
			<playground-gradient-engine />
		</section>
	</article>
</template>
