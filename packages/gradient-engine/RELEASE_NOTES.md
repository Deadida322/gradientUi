# Gradient Engine 1.2.0

- Added `createGradientMorphController` to the root and `/effects` exports.
  It accepts normalized energy and position input and returns per-blob CSS
  transforms. The host supplies elapsed time and owns its animation loop.
- Added reactive and controlled morph modes. Automatic mode continues to use
  CSS keyframes.

See the [standalone engine guide](https://gradient-ui-docs.netlify.app/docs/gradient-engine/standalone)
and [Reactive Morph playground](https://gradient-ui-docs.netlify.app/docs/gradient-engine/playground).
