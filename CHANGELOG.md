# Changelog

## 1.5.0 - Unreleased

### Added

- Added GButton stretch and mobile-first responsive size/stretch overrides.
- Added responsive size to text fields, selects, comboboxes, toggle buttons and FABs.
- Exported reusable responsive prop factories and composables.
- Added GImageDropzone.src for a display-only initial or fallback image.
- Added shared and per-menu navbar menuOptions.width with numeric and CSS lengths.
- Added start/end direction to voice messages, recorders and composers.

### Documentation

- Added interactive voice direction examples and API descriptions.
- Added 1.5.0 upgrade notes, release badges and release workflow instructions.

### Package notes

- Core targets 1.5.0; manifests remain at 1.4.0 until the release workflow runs.
- Gradient Engine 1.2.0 and Nuxt 1.1.0 remain unchanged and compatible.

## 1.4.0 - 2026-12-02

### Added

- Added `GSkeleton` with neutral pulse and gradient-engine morph variants,
  text, rectangle and circle shapes, configurable dimensions and loaded-content
  slots. Morph uses large blurred blobs and the complementary material palette.
  Both variants respect reduced motion and can be rendered without animation.
- Added `GNavbar.options` for declarative navigation trees with nested `children`,
  typed `GNavbarOption` data and an `item` slot for custom labels and badges.
- Added optional Vue Router `to` links to navbar items, menu triggers and
  sub-items, with native anchor fallback for string destinations.
- Added `GBottomNavigation.pill` for a detached rounded capsule with responsive
  outer gaps, equal inner padding, safe-area offsets and support for static,
  sticky and fixed placement. Pill uses a thin, short indicator centered under
  the active destination; standard navigation retains its full-width indicator.

### Changed

- Migrated documentation navigation to navbar options. Active descendants
  highlight their parent menu before the dropdown opens.
- Added skeleton documentation and interactive examples for standard and morph
  loading states.
- Added a pill bottom-navigation example combining glass, gradient-engine morph
  and the complementary `materialAction` palette.

### Fixed

- Fixed bottom-navigation frame styles being overridden by `GGradient`, so
  configured width and fixed/sticky positioning are applied correctly.
- Fixed contained `GQuickActions` layout and kept its underlay within the local
  container.
- Removed the inline SVG baseline gap in `GSquircle`.

### Package notes

- This release targets `@gradient-ui/core@1.4.0`. The engine dependency remains
  `@gradient-ui/gradient-engine@^1.2.0`; no new engine release is required.
- `@gradient-ui/nuxt@1.1.0` accepts core `1.4.0` and derives the new skeleton
  auto-import from core's component catalogue.

## 1.3.0 - 2026-11-30

### Added

- Added `GVoiceRecorder`, `GVoiceMessage` and `GVoiceComposer` for local
  recording, seekable playback and drafting a voice message before sending.
  Recording returns an audio Blob, its duration, MIME type and normalized
  waveform data.
- Added recorder layout options, standard button sizes and responsive waveform
  density, thickness and track height. Playback can use supplied waveform
  metadata or generate it from the audio.
- Added a mobile bottom-sheet presentation for `GModal`, with touch dismissal
  and an accessible height toggle. Use `:mobile-sheet="false"` to retain the
  centered dialog on mobile.
- Added reactive and controlled material morph modes. Applications can feed
  normalized input into `GButton` and `GGradientMaterial` through `morphInput`.

### Changed

- Split the Gradient Engine documentation into an overview, standalone guide,
  material integration, playground and API reference. Added desktop and mobile
  navigation and grouped playground examples into format, SVG, effects, motion,
  Reactive Morph and Voice tabs.
- Added interactive Voice examples for layout, waveform appearance and playback.
- Updated the Figma plugin to retain linked paint styles when updating supported
  gradients.

### Fixed

- Kept the waveform aligned when the composer switches from recording to
  playback preview by using the same button footprint in both states.

### Package notes

- Publish `@gradient-ui/gradient-engine@1.2.0` before
  `@gradient-ui/core@1.3.0`. Core uses the new morph controller exported by the engine.
- The existing `@gradient-ui/nuxt@1.1.0` derives auto-imports from the installed
  core package and accepts core `1.3.0`.

## 1.2.0 2026-10-25

### Added

- Added `GBottomNavigation` and `GBottomNavigationItem` with controlled/default
  selection, keyboard navigation, native links and optional Vue Router links,
  material variants, gradient recipes, morph and safe-area support.
- Added `GFileInput`, `GImageInput`, `GFileDropzone` and `GImageDropzone` with
  shared selection/validation composables, cancellation of stale image checks,
  local previews, file limits, typed events and customizable rejection output.
- Added the public `GSpacer` flex-layout utility.
- Added public Sass media mixins at `@gradient-ui/core/styles/media`, including
  configurable breakpoints and inclusive `up`, `down` and `between` queries.
- Added `to` to `GButton`, with optional Vue Router integration and native
  anchor fallback for string destinations without requiring Nuxt.
- Added typed `select`, `open` and `close` events and `closeOnSelect` to
  `GQuickActions`, alongside controlled open state through `v-model`.
- Added `GExpansion.titleTag` to customize the title wrapper tag.
- Added `GDropdown` to the public component exports and Nuxt auto-import list.
- Added `rounded` and `hide-message` props to `GInput`, `GTextarea`, `GSelect`
  and `GCombobox`.
- Added component documentation and examples for `GDropdown` and `GNavbar`,
  including controlled dropdown state, varied activators and large-logo navbar
  layouts.

### Changed

- Decoupled package releases: the release workflow selects core, engine or Nuxt,
  bumps and publishes only that package, and uses separate tag namespaces.
- Replaced forced workspace version/range synchronization with semver
  compatibility and per-manifest lockfile checks.
- Shared the moving navigation indicator between `GNavbar`, BottomNavigation
  and horizontal/vertical line `GTabs`; shared navigation now follows DOM order
  and tracks replacement of native and router-link elements.
- Centralized navigation props and material resolution, including `state`,
  `activeColor` and indicator gradient recipes.
- Unified file and select field behavior through shared field-control hooks;
  `GForm` waits for pending file checks before validation and valid submission.
- Added common morph text contrast shadows that follow the final text color,
  with a foreground-based fallback for browsers without relative colors.
- Added documentation, examples and `1.2.0` release badges for new components;
  removed obsolete `0.6.0`/`0.8.0` badges from current documentation.
- Decoupled `GNavbarItem` and `GNavbarMenu` height from the navbar shell. Use
  `--g-navbar-height` for the shell and `--g-navbar-item-height` for navigation
  items.
- Consolidated `GIcon` onto one implementation with a predictable square
  `inline-flex` layout and centered glyphs.
- Improved prepend and append alignment in button content.
- Improved the release workflow so interrupted multi-package releases can be
  resumed safely and local workspace dependencies are built before publishing.

### Fixed

- Reset native styles for Gradient UI polymorphic tags and lists inside
  dropdowns/menus without overriding component-specific styles.
- Fixed icon buttons clipping GitHub, npm and custom icon content while
  retaining ellipsis for long text labels.
- Fixed file rejection callback ordering, cancellation on constraint changes
  and image count limits being checked before expensive decoding.
- Fixed native file `FormData` association for external forms and reparenting.
- Fixed oversized image previews with compact shared file items, centered
  cover images, themed overlays and separated rejection rows.
- Fixed abrupt tooltip closing by combining opacity and scale; overlay and
  floating resources now remain active until leave finishes, including modal
  stacking and body scroll locks.
- Fixed controlled `GDropdown` state synchronization.
- Fixed dropdown activators opening and immediately closing on their first
  pointer click when both click and focus activation are enabled.
- Fixed navbar menus stretching to match oversized logos or other tall header
  content.
- Fixed `GIcon` alignment in standalone usage and composed controls.
- Fixed compact fields reserving helper-message space when messages are hidden.

### Breaking Changes

- No required API migrations. Custom styles that depended on `GIcon` being a
  block-level flex container may need to move layout rules to a wrapper.

### Package Notes

- `@gradient-ui/core`, `@gradient-ui/gradient-engine` and `@gradient-ui/nuxt`
  are versioned and released independently. The `1.2.0` release targets core;
  engine and Nuxt keep their current versions and compatible dependency ranges.
- `@gradient-ui/gradient-engine` and `@gradient-ui/nuxt` have no direct
  implementation changes in this release.

## 1.0.1 - 2026-10-20

### Fixed

- Fixed Nuxt module type preparation by using the official module builder and
  resolving setup types from the installed Nuxt kit.
- Declared the Nuxt schema dependency required by generated module types.
- Fixed documentation builds resolving Nuxt Fonts and the Linux Lightning CSS
  binary in CI.
- Hardened the release workflow and restored a consistent `1.0.1` package
  baseline after a partial publish.

## 1.0.0 - 2026-10-20

### Added

- Added `GAvatar` and `GAvatarGroup` with image, initials, icon, shape, size,
  material variant and texture support.
- Added `GCard` with composable anatomy, layout options, material variants,
  media-friendly slots and texture support.
- Added `GDivider` with horizontal and vertical orientation, labels, icon and
  content slots, material variants, gradient-aware styling and textures.
- Added `GCombobox` as an editable select built on shared select primitives,
  with typed props and slots, filtering, multiple chips, custom add flow and
  `add` event support.
- Added `GStepper`, `GStepPanel` and `GStepperActions` for declarative ordered
  flows with typed item, panel and actions slots.
- Added shared navigation controller and keyboard handling for tab-like and
  step-like components.
- Added reusable state icon resolution for semantic indicators and per-item
  stepper icon overrides.
- Added `@gradient-ui/nuxt` for Nuxt 3/4 SSR, theme head styles, request-local
  runtime state, Teleports, component auto-imports and optional Color Mode
  integration.
- Added public SSR utilities for deterministic theme head output, CSP nonces,
  request-local viewport values and stable IDs.
- Added `GImg` with aspect ratio, responsive image attributes, lazy placeholder,
  gradient overlay, object fit and content slots.
- Added `useGradientUI()` for access to the Nuxt service runtime outside Vue
  component setup.
- Added Nuxt SSG documentation, SSR/CSP guidance, Figma plugin documentation,
  SEO metadata, sitemap and favicon support.

### Changed

- Refactored select-like field behavior so combobox reuses shared item
  normalization, selection, keyboard and field-control composables.
- Refactored `GTabs` onto the shared navigation controller used by `GStepper`.
- Improved input surface variants with clearer `default`, `tonal`, `glass`,
  `outlined` and `text` behavior.
- Moved the documentation application from Vite to Nuxt SSG.
- Consolidated publishing into one release workflow with workspace-version
  synchronization and npm Trusted Publishing through GitHub OIDC.

### Breaking Changes

- `GChip` remove interactions now use the `remove` event as the preferred Vue
  API.
- Removed `createAppScopedState`; use `defineAppScopedState`.
- `useSnackbar()` and `useLoading()` now require an active Vue setup context.
  Use `useGradientUI()` in Nuxt code outside setup or
  `getGradientUIServices(app)` in a plain Vue host.

## 0.5.0

Gradient UI `0.5.0` is a stable release focused on the new color,
material and gradient architecture.

### Added

- Added the standalone `@gradient-ui/gradient-engine` package.
- Added gradient recipes for `glare`, `monochrome`, `complementary`,
  `split-complementary`, `analogous`, `triadic`, `tetradic`, `rectangle`,
  `square` and `duotone`.
- Added engine output for CSS gradients, SVG gradients, canvas descriptors,
  shadows, drop-shadows, morph effects and animation CSS.
- Added material token generation through `createGradientMaterial`.
- Added a client runtime layer in Gradient UI for generated keyframes and morph
  SVG filters.
- Added gradient-engine documentation and playground examples.

### Changed

- Reworked color generation around the new palette and color-system layer.
- Reworked gradient-backed component surfaces to use gradient material output.
- Changed the main component variant model: `default` is now the regular
  material fill, while `gradient` is the explicit gradient surface.
- Improved gradient text contrast by choosing foreground color from generated
  gradient stops.
- Improved gradient border animation behavior for supported animation presets.

### Breaking Changes

- Replaced gradient `variant="filled"` usage with `variant="gradient"`.
- `default` should be used for the normal non-gradient material fill.
- Gradient animation and morph effects are now material/runtime concerns rather
  than ad hoc component CSS.

### Package Notes

- `@gradient-ui/gradient-engine@0.6.0` is used as the standalone engine package.
- The engine package is framework-free and does not mount DOM nodes by itself.
- SSR support should use generated `cssVars`, `cssText` and `keyframes`, while
  client adapters mount optional runtime effects.

### Migration

```vue
<!-- before -->
<g-button variant="filled" />

<!-- after -->
<g-button variant="gradient" />
```

```ts
// before
createGradientUI({
	defaults: {
		GButton: {
			variant: 'filled'
		}
	}
});

// after
createGradientUI({
	defaults: {
		GButton: {
			variant: 'default'
		}
	}
});
```

Use `variant="gradient"` only when the component should render the expressive
gradient background.
