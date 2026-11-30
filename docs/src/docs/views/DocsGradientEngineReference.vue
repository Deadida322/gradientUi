<script setup lang="ts">
	import DocsPropsTable from '@docs/components/DocsPropsTable.vue';
	import type { DocsPropRow } from '@docs/types';

	const coreApiRows: DocsPropRow[] = [
		{
			name: 'gradientCore',
			type: 'namespace',
			defaultValue: '-',
			description:
				'Framework-free model, recipes, presets and type exports for standalone usage.'
		},
		{
			name: 'gradientFormatters',
			type: 'namespace',
			defaultValue: '-',
			description:
				'Pure output adapters for CSS gradients, SVG gradients, source SVG animation and CanvasGradient.'
		},
		{
			name: 'gradientEffects',
			type: 'namespace',
			defaultValue: '-',
			description:
				'Effect adapters for box-shadow, drop-shadow and SVG-filter morph layers.'
		},
		{
			name: 'gradientAnimation',
			type: 'namespace',
			defaultValue: '-',
			description:
				'CSS animation helpers for background shift, pulse, rotate and hue-rotate motion.'
		},
		{
			name: 'gradientMaterial',
			type: 'namespace',
			defaultValue: '-',
			description:
				'Gradient UI integration layer that turns engine output into reusable CSS variables, presets and material tokens.'
		}
	];

	const formatterApiRows: DocsPropRow[] = [
		{
			name: 'createGradientModelFromColor',
			type: '(color, options) => GradientModel',
			defaultValue: '-',
			description:
				'Creates a reusable gradient model from a seed color and recipe options.'
		},
		{
			name: 'toCssGradient',
			type: '(model) => string',
			defaultValue: '-',
			description: 'Formats the model as a CSS background-image gradient.'
		},
		{
			name: 'toGradientBoxShadow',
			type: '(model, options?) => string',
			defaultValue: '-',
			description:
				'Builds an elevation shadow from one dominant gradient color and an optional neutral contact layer.'
		},
		{
			name: 'toGradientDropShadow',
			type: '(model, options?) => string',
			defaultValue: '-',
			description:
				'Builds CSS drop-shadow filters for icons, images and transparent elements.'
		},
		{
			name: 'toSvgGradientMarkup',
			type: '(model, options?) => string',
			defaultValue: '-',
			description:
				'Creates standalone SVG markup with a gradient paint server and preview shape.'
		},
		{
			name: 'toCanvasGradient',
			type: '(context, model, options?) => CanvasGradient',
			defaultValue: '-',
			description:
				'Converts the model to a CanvasGradient for direct canvas rendering.'
		}
	];

	const modelOptionRows: DocsPropRow[] = [
		{
			name: 'recipe',
			type: 'GradientRecipe',
			defaultValue: 'glare',
			description:
				'Color harmony used to generate stops: glare, monochrome, complementary, analogous, triadic, tetradic, rectangle, square or duotone.'
		},
		{
			name: 'type',
			type: 'linear | radial | conic',
			defaultValue: 'linear',
			description:
				'Gradient rendering mode used by CSS, SVG and canvas formatters.'
		},
		{
			name: 'direction',
			type: 'number | string',
			defaultValue: '135',
			description:
				'Linear angle or CSS direction. Used by linear gradients and animation previews.'
		},
		{
			name: 'position',
			type: 'string',
			defaultValue: 'center',
			description:
				'Radial and conic position, for example center, top left or bottom right.'
		},
		{
			name: 'colors',
			type: 'readonly string[]',
			defaultValue: '-',
			description: 'Explicit color list for duotone or custom recipes.'
		}
	];

	const materialOptionRows: DocsPropRow[] = [
		{
			name: 'recipes',
			type: 'readonly GradientTokenRecipe[]',
			defaultValue: "['glare', 'soft', 'mesh']",
			description:
				'Token bundle to generate. Recipes can be core harmonies, registered presets or material helpers like mesh and soft.'
		},
		{
			name: 'effects',
			type: 'boolean',
			defaultValue: 'false',
			description:
				'Adds box-shadow, drop-shadow and morph filter variables beside the base gradient variable.'
		},
		{
			name: 'animations',
			type: 'boolean',
			defaultValue: 'false',
			description:
				'Adds animation variables and keyframes from the selected preset or animation options.'
		},
		{
			name: 'morph',
			type: 'GradientMorphOptions',
			defaultValue: '-',
			description:
				'Controls gooey SVG-filter morph output when effects are enabled.'
		},
		{
			name: 'prefix',
			type: 'string',
			defaultValue: '--g-gradient',
			description: 'CSS variable prefix for generated material tokens.'
		},
		{
			name: 'registry',
			type: 'GradientPresetRegistry',
			defaultValue: 'gradientPresets',
			description:
				'Preset registry used to resolve named material recipes.'
		}
	];

	const morphOptionRows: DocsPropRow[] = [
		{
			name: 'preset',
			type: 'soft | liquid | ripple',
			defaultValue: 'soft',
			description:
				'Morph motion and filter profile for gooey animated backgrounds.'
		},
		{
			name: 'blendMode',
			type: 'GradientMorphBlendMode',
			defaultValue: 'hard-light',
			description:
				'CSS mix-blend-mode used by generated morph layers and mapped to Figma blend modes in the plugin.'
		},
		{
			name: 'blobCount',
			type: 'number',
			defaultValue: 'preset',
			description:
				'Number of animated radial color blobs generated from the gradient model.'
		},
		{
			name: 'blur',
			type: 'number',
			defaultValue: 'preset',
			description:
				'Outer CSS blur applied after the SVG goo filter. Higher values soften transitions.'
		},
		{
			name: 'contrast',
			type: 'number',
			defaultValue: 'preset',
			description:
				'Alpha contrast inside the SVG filter. Higher values make the morph more visible.'
		},
		{
			name: 'opacity',
			type: 'number',
			defaultValue: 'preset',
			description: 'Opacity of the animated blob layer.'
		},
		{
			name: 'duration',
			type: 'number | string',
			defaultValue: 'preset',
			description:
				'Base animation duration. Individual blobs receive deterministic variation.'
		}
	];
</script>

<template>
	<article class="docs-page">
		<header class="docs-page__header">
			<nuxt-link
				class="docs-page__link"
				to="/docs/gradient-engine">
				Gradient engine
			</nuxt-link>
			<h1>Gradient engine API</h1>
			<p>
				Look up engine functions and options for models, materials and
				morph effects.
			</p>
		</header>

		<section class="docs-page__section">
			<span
				id="api"
				class="docs-page__anchor"></span>
			<h2>API surface</h2>
			<p>
				The public API keeps the standalone engine separate from the
				material integration layer. Options stay plain objects so they
				are easy to serialize into design tokens.
			</p>
			<h3 id="layers">Layers and functions</h3>
			<docs-props-table
				:rows="coreApiRows"
				name-label="Layer"
				default-label="Default" />
			<h3 id="functions">Core functions</h3>
			<docs-props-table
				:rows="formatterApiRows"
				name-label="Function"
				default-label="Default" />
			<h3 id="model-options">Model options</h3>
			<docs-props-table :rows="modelOptionRows" />
			<h3 id="material-options">Material options</h3>
			<docs-props-table :rows="materialOptionRows" />
			<h3 id="morph-options">Morph options</h3>
			<docs-props-table :rows="morphOptionRows" />
		</section>
	</article>
</template>

<style scoped lang="scss">
	h3[id] {
		scroll-margin-top: calc(
			var(--g-navbar-height, 56px) + var(--g-token-space-4)
		);
	}
</style>
