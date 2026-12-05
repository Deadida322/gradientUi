import type {
	DocsComponentApi,
	DocsComponentCatalogItem
} from './componentApi';
import type { DocsComponentPageMeta } from '@docs/types';
import { docsVoiceReleaseBadge } from './releaseBadges';

export const voiceRecorderCatalog: DocsComponentCatalogItem = {
	id: 'voice-recorder',
	title: 'GVoiceRecorder',
	group: 'form',
	description: 'Voice message recording with audio-reactive morph blobs.',
	to: '/docs/components/voice-recorder',
	badge: docsVoiceReleaseBadge
};
export const voiceRecorderPage: DocsComponentPageMeta = {
	id: 'voice-recorder',
	usage: {
		title: 'Usage',
		description:
			'Tap the microphone to request permission and start recording. Speak to animate the blobs, then tap Stop to receive a Blob. Requires HTTPS or localhost and browser support for MediaRecorder and Web Audio. Audio is kept locally; the component does not upload it.'
	},
	examples: {
		title: 'Examples',
		description:
			'The record event returns { blob, duration, mimeType, waveform }; duration is measured in seconds. The browser selects the recording format, so do not assume WAV or MP3. Cancel discards the current take and releases the microphone. Closing or unmounting the component also releases capture. Reduced motion disables blob movement without disabling recording.'
	}
};
export const voiceRecorderApi: DocsComponentApi = {
	id: 'voice-recorder',
	title: 'GVoiceRecorder',
	group: 'form',
	description: voiceRecorderCatalog.description,
	props: [
		{
			name: 'direction',
			type: "'start' | 'end'",
			defaultValue: "'start'",
			description:
				'Controls at the logical start or end of the waveform. End mirrors the horizontal layout; the composer also passes it to the recorder and player.'
		},
		{
			name: 'size',
			type: "'s' | 'm' | 'l' | 'xl'",
			defaultValue: "'m'",
			description: 'Size of the recording and cancel buttons.'
		},
		{
			name: 'waveformBars',
			type: 'number',
			defaultValue: '33',
			description:
				'Number of live bars at a track width of 240px. The visible count adjusts to the actual width to keep spacing consistent, up to 120 bars. The waveform returned by the record event always covers the full take.'
		},
		{
			name: 'layout',
			type: 'GVoiceRecorderLayout',
			defaultValue: '{}',
			description:
				'Set recordButton, waveform, duration, cancelButton, halos or error to false to hide that element. For an external recording button, use the exposed start() and stop() methods.'
		},
		{
			name: 'errorMessages',
			type: 'VoiceErrorMessages',
			defaultValue: '{}',
			description:
				'Localized messages keyed by permission-denied, device-unavailable, unsupported, recording-failed or playback-failed. Error events provide a VoiceError with code and cause.'
		},
		{
			name: 'disabled',
			type: 'boolean',
			defaultValue: 'false',
			description:
				'Disables starting. Switching to disabled cancels an active or pending recording.'
		},
		{
			name: 'maxDuration',
			type: 'number',
			defaultValue: '60',
			description:
				'Maximum recording duration in seconds. Zero removes the automatic limit.'
		},
		{
			name: 'label',
			type: 'string',
			defaultValue: "'Record voice message'",
			description: 'Idle label and accessible start button name.'
		},
		{
			name: 'stopLabel',
			type: 'string',
			defaultValue: "'Stop recording'",
			description: 'Accessible stop button name.'
		},
		{
			name: 'cancelLabel',
			type: 'string',
			defaultValue: "'Cancel recording'",
			description: 'Label for discarding an active or pending recording.'
		}
	],
	emits: [
		{
			name: 'record',
			type: '(recording: VoiceRecording) => void',
			description:
				'Completed audio: Blob, duration in seconds, actual MIME type and a normalized waveform of the full take. Not emitted for cancelled takes.'
		},
		{
			name: 'error',
			type: '(error: VoiceError) => void',
			description:
				'Permission, unsupported browser or capture error. The component displays the error unless layout.error is false.'
		},
		{
			name: 'cancel',
			type: '() => void',
			description:
				'Cancellation by the user, cancel() method, or disabled becoming true.'
		}
	],
	cssVariables: [
		{
			name: '--g-voice-waveform-bar-width',
			type: 'CSS length',
			defaultValue: '3px',
			description: 'Thickness of each waveform bar.'
		},
		{
			name: '--g-voice-waveform-height',
			type: 'CSS length',
			defaultValue: 'var(--g-token-voice-track-height)',
			description: 'Height of the waveform track.'
		},
		{
			name: '--g-voice-recorder-waveform-width',
			type: 'CSS length',
			defaultValue: '240px',
			description:
				'Width of the live SVG track. Shrinks to fit its container.'
		}
	],
	examples: [
		{
			id: 'voice-recorder-basic',
			label: 'Basic',
			code: '<g-voice-recorder @record="handleRecording" />'
		}
	]
};
