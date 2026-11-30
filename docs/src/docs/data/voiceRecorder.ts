import type {
	DocsComponentApi,
	DocsComponentCatalogItem
} from './componentApi';
import type { DocsComponentPageMeta } from '@docs/types';

export const voiceRecorderCatalog: DocsComponentCatalogItem = {
	id: 'voice-recorder',
	title: 'GVoiceRecorder',
	group: 'form',
	description: 'Voice message recording with audio-reactive morph blobs.',
	to: '/docs/components/voice-recorder',
	badge: { label: '1.3.0', tone: 'new', title: 'Preview for 1.3.0.' }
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
				'Permission, unsupported browser or capture error. The component also displays the error.'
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
			name: '--g-voice-recorder-size',
			type: 'CSS length',
			defaultValue: '44px',
			description: 'Diameter of the recording button.'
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
