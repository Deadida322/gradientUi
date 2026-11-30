# Gradient UI 1.3.0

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
