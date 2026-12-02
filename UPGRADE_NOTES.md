# Gradient UI 1.4.0

## Skeleton placeholders

Use `GSkeleton` for neutral placeholders, or select `variant="morph"` for large
blurred gradient-engine blobs with the complementary material palette.

```vue
<g-skeleton :loading="loading" width="70%">
	<h2>{{ title }}</h2>
</g-skeleton>

<g-skeleton variant="morph" shape="rect" :height="180" />
```

Shapes are `text`, `rect` and `circle`. Numeric dimensions use pixels; strings
accept CSS sizes. Set `animated` to false for a static placeholder. Reduced
motion disables animation automatically. For a group of decorative placeholders,
set `aria-hidden` on them and announce loading on their parent.

## Declarative navbar navigation

Pass `options` to `GNavbar` instead of writing each item and dropdown manually.
Use `children` for nested groups, `to` for Vue Router destinations and `href` for
external links. A string `to` or `href` becomes the selection value unless
`value` is provided. Object routes should provide an explicit `value`.

```vue
<g-navbar
	:model-value="route.path"
	:options="[
		{ label: 'Guide', to: '/docs/get-started' },
		{
			label: 'Resources',
			children: [{ label: 'Components', to: '/docs/components' }]
		}
	]" />
```

The `item` slot receives `{ option }` for custom labels, descriptions or badges.
Existing `GNavbarItem`, `GNavbarMenu`, dropdown slots and controlled selection
remain supported. Supplying the default slot overrides `options` rendering.
Router integration is optional; string destinations fall back to native anchors.

## Pill bottom navigation

Set `pill` on `GBottomNavigation` for a detached rounded capsule with equal
inner padding and a thin, short selection line centered under the active item.
Combine it with `position="fixed"` to float above the bottom edge. Safe-area
insets are applied outside the capsule. Reserve space for the fixed panel in
the page content.

Pill works with the existing materials and gradient-engine morph options. For
example, combine glass with the complementary `materialAction` palette:

```vue
<g-bottom-navigation
	v-model="active"
	pill
	position="fixed"
	variant="glass"
	:border-width="0"
	gradient-recipe="materialAction"
	morph
	:morph-options="{ preset: 'soft', blobCount: 4, scale: 1.6, blur: 28 }">
	<g-bottom-navigation-item value="chats" icon="chat" label="Chats" />
	<g-bottom-navigation-item value="calls" icon="phone" label="Calls" />
</g-bottom-navigation>
```

Set `--g-bottom-navigation-pill-gap` and
`--g-bottom-navigation-pill-max-width` on a parent to adjust the outer spacing
and maximum width. Customize the pill indicator with
`--g-bottom-navigation-indicator-width` and
`--g-bottom-navigation-indicator-height`. Standard bottom navigation retains
its existing full-width indicator.

See the [Pill + morph example](https://gradient-ui-docs.netlify.app/docs/components/bottom-navigation).

## Package compatibility

This is a backwards-compatible minor release of `@gradient-ui/core`.
The engine dependency remains `@gradient-ui/gradient-engine@^1.2.0`.
`@gradient-ui/nuxt@1.1.0` supports core `1.4.0` and reads its component catalogue
for auto-imports, including `GSkeleton`. Engine, Nuxt and the private Figma plugin
retain their independent versions.

## Previous release: 1.3.0

## Voice messages

Use `GVoiceRecorder` to capture local audio, `GVoiceMessage` to preview or play
a message, or `GVoiceComposer` for recording, previewing, deleting and sending
a draft. The application receives the audio Blob and owns any upload.

```vue
<g-voice-composer
	size="m"
	:waveform-bars="24"
	:recorder-layout="{ cancelButton: false }"
	@send="sendRecording" />
```

- Microphone capture requires HTTPS or localhost and browser microphone
  permission. Keep the MIME type returned by the recorder when uploading.
- Store `duration` and `waveform` from `VoiceRecording` if the player should
  render the waveform without downloading and decoding the full audio.
- `waveform-bars` sets live density per 240 px of track width. Use
  `--g-voice-waveform-bar-width` and `--g-voice-waveform-height` to style
  the recording and playback waveforms.

[Recording guide](https://gradient-ui-docs.netlify.app/docs/components/voice-recorder) ·
[Playback guide](https://gradient-ui-docs.netlify.app/docs/components/voice-message) ·
[Composer guide](https://gradient-ui-docs.netlify.app/docs/components/voice-composer)

## Mobile dialogs

`GModal` uses a bottom sheet on small screens by default. Set
`:mobile-sheet="false"` on dialogs that should remain centered on mobile.

[Modal guide](https://gradient-ui-docs.netlify.app/docs/components/modal)

## Reactive morph

`GButton` and `GGradientMaterial` accept stable `morphOptions` with
`mode: 'reactive'` or `mode: 'controlled'` and a separate `morphInput` prop
for live values. Existing automatic CSS morphs keep their default mode.

The core release requires `@gradient-ui/gradient-engine@^1.2.0`. The existing
Nuxt `1.1.0` integration supports this core release.

[Gradient Engine playground](https://gradient-ui-docs.netlify.app/docs/gradient-engine/playground)
