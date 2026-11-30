# Gradient Engine

Framework-free gradient generation engine used by Gradient UI.

`@gradient-ui/gradient-engine` creates deterministic gradient models, CSS
gradients, SVG gradients, canvas gradient descriptors, shadows, morph effects,
animation CSS and material tokens. It does not touch the DOM by default, so it
can be used from Vue, React, vanilla JavaScript, server builds or design-system
tooling.

## Install

```bash
npm install @gradient-ui/gradient-engine
```

## Quick Start

```ts
import {
	createGradientFromColor,
	createGradientMaterial
} from '@gradient-ui/gradient-engine';

const background = createGradientFromColor('#704aff', {
	recipe: 'glare',
	type: 'linear',
	direction: 135
});

const material = createGradientMaterial('#704aff', {
	preset: 'materialAction',
	animation: {
		preset: 'shift',
		duration: 6000
	}
});
```

`createGradientFromColor` returns a ready-to-use CSS background value.
`createGradientMaterial` returns a richer object for components: CSS variables,
CSS text, optional keyframes, effects and the underlying gradient model.

Material output is memoized by seed and material options. Repeated calls with
the same input reuse the same pure result instead of recalculating palettes,
stops, shadows, morph blobs and keyframes.

## API Layers

The package is split into small subpath exports:

```ts
import { createGradientFromColor } from '@gradient-ui/gradient-engine/core';
import { toCssGradient } from '@gradient-ui/gradient-engine/formatters';
import { createGradientMorph } from '@gradient-ui/gradient-engine/effects';
import { toGradientAnimationCSS } from '@gradient-ui/gradient-engine/animation';
import { createGradientMaterial } from '@gradient-ui/gradient-engine/material';
```

- `core` creates palettes, recipes and gradient models.
- `formatters` converts models to CSS, SVG and canvas-friendly output.
- `effects` creates shadow, drop-shadow and morph effect values.
- `animation` creates CSS keyframes and animation declarations.
- `material` creates component-oriented tokens for UI libraries.

## Recipes

Gradient recipes describe color harmony, not rendering format.

```ts
createGradientFromColor('#704aff', { recipe: 'monochrome' });
createGradientFromColor('#704aff', { recipe: 'complementary' });
createGradientFromColor('#704aff', { recipe: 'split-complementary' });
createGradientFromColor('#704aff', { recipe: 'analogous' });
createGradientFromColor('#704aff', { recipe: 'triadic' });
createGradientFromColor('#704aff', { recipe: 'tetradic' });
createGradientFromColor('#704aff', { recipe: 'rectangle' });
createGradientFromColor('#704aff', { recipe: 'square' });
createGradientFromColor('#704aff', { recipe: 'duotone' });
createGradientFromColor('#704aff', { recipe: 'glare' });
```

## Gradient Types

```ts
createGradientFromColor('#704aff', {
	type: 'linear',
	direction: 135
});

createGradientFromColor('#704aff', {
	type: 'radial',
	shape: 'circle',
	position: '50% 45%'
});

createGradientFromColor('#704aff', {
	type: 'conic',
	position: '50% 50%'
});
```

## Materials

Materials are the bridge between the pure engine and component libraries.

```ts
const material = createGradientMaterial('#704aff', {
	preset: 'materialAction',
	recipe: 'glare',
	effects: true,
	animation: {
		preset: 'shift',
		duration: 6000
	}
});
```

The returned object is intentionally serializable:

```ts
material.id;
material.className;
material.style;
material.cssVars;
material.cssText;
material.keyframes;
material.gradient;
material.effects;
material.animation;
```

This lets a Vue, React or vanilla adapter decide how to apply the result:
inline styles, a generated stylesheet, CSS variables, SSR-injected CSS or a
client runtime registry.

The material cache is intentionally small and bounded. Use the cache helpers
when a long-running tool needs explicit control:

```ts
import {
	clearGradientMaterialCache,
	getGradientMaterialCacheStats,
	setGradientMaterialCacheLimit
} from '@gradient-ui/gradient-engine/material';

setGradientMaterialCacheLimit(256);
console.log(getGradientMaterialCacheStats());
clearGradientMaterialCache();
```

## SVG

```ts
import {
	createGradientModelFromColor,
	toSvgGradient
} from '@gradient-ui/gradient-engine';

const model = createGradientModelFromColor('#704aff', {
	recipe: 'analogous',
	type: 'linear'
});

const svg = toSvgGradient(model, {
	id: 'brand-gradient'
});
```

SVG helpers are for generated markup and definitions. They do not mount the SVG
into the document.

## Animations

```ts
import { toGradientAnimationCSS } from '@gradient-ui/gradient-engine';

const animation = toGradientAnimationCSS({
	name: 'hero-gradient',
	preset: 'shift',
	duration: 8000
});
```

Available presets: `shift`, `pulse`, `rotate`, `hue-rotate`.

Different surfaces should opt into animation carefully. For example, `rotate`
is useful for large decorative surfaces, but usually too aggressive for compact
buttons and borders.

## Effects

Effects are plain strings or serializable descriptions.

```ts
import {
	createGradientBoxShadow,
	createGradientDropShadow,
	createGradientMorph
} from '@gradient-ui/gradient-engine/effects';

const boxShadow = createGradientBoxShadow('#704aff');
const dropShadow = createGradientDropShadow('#704aff');
const morph = createGradientMorph('#704aff', {
	preset: 'liquid',
	blobCount: 5
});
```

The engine only creates values. DOM-specific mounting for SVG filters, style
tags or animation lifecycles belongs in an adapter.

## External morph signals

Material morph supports `mode: 'auto' | 'reactive' | 'controlled'` (default:
`auto`). Vue material surfaces accept a separate `morphInput` prop. Keep live
signals outside `morphOptions` so changing energy does not regenerate the
gradient or restart its controller:

```vue
<g-button
  variant="glass"
  :morph-options="morphOptions"
  :morph-input="{ energy, x, y }"
  label="Reactive material"
/>
```

Define a stable `morphOptions` object in setup, for example
`{ mode: 'reactive', motion: { movement: 3, pulse: 0.2 } }`.
The same API works with `GGradientMaterial`. `auto` retains CSS keyframes;
the other modes disable them and use the runtime controller, respecting
reduced motion and disposing animation frames on teardown. The recorder feeds
microphone energy into this material API rather than drawing its own blobs.

`createGradientMorphController` is exported from the package root and `/effects`.
It consumes normalized input without accessing audio, sensors, the DOM or a clock:

```ts
import { createGradientMorphController } from '@gradient-ui/gradient-engine/effects';

const controller = createGradientMorphController(blobs, {
  mode: 'reactive', // idle movement plus external input
  intensity: 1,    // external movement multiplier, 0-3
  movement: 1,     // translation strength, 0-5
  pulse: 1,        // size pulsation, 0-2; zero keeps sizes fixed
  speed: 1,        // trajectory speed, 0-5
  attack: 60,      // milliseconds
  release: 220
});

controller.setInput({ energy: 0.8, x: -0.2, y: 0.4 });
const transforms = controller.update(deltaMs);
// Apply transforms[i] to the corresponding blob element.
```

`energy` is clamped to 0–1; `x/y` to −1–1. Partial updates retain the other
channels. Supply elapsed milliseconds on each animation frame; elapsed time is
capped at 100ms to avoid jumps after a suspended tab. `controlled` mode removes
autonomous time-based motion. `reset()` clears the signal, smoothing and clock.
Set `reducedMotion: true` to return static transforms.

Disable CSS keyframe animation on externally controlled blob elements
(`animation: none`) so it cannot override the returned transforms. Keep the
existing CSS animation path for automatic morph. The application owns its frame
loop and must cancel it on teardown. The engine does not request microphone or
motion permissions. See **Reactive morph** in the documentation playground for
manual energy and tilt inputs.

## SSR

The core package is SSR-safe because it has no browser side effects. For SSR,
generate the material/model on the server, serialize `cssVars`, `cssText` and
`keyframes`, then let the client adapter mount optional runtime effects such as
morph SVG filters.

## License

MIT
