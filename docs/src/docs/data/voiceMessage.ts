import type {
	DocsComponentApi,
	DocsComponentCatalogItem
} from './componentApi';
import type { DocsComponentPageMeta } from '@docs/types';
import { docsVoiceReleaseBadge } from './releaseBadges';

export const voiceMessageCatalog: DocsComponentCatalogItem = {
	id: 'voice-message',
	title: 'GVoiceMessage',
	group: 'data-display',
	description:
		'Voice message playback with pause, resume, waveform seeking and smooth progress.',
	to: '/docs/components/voice-message',
	badge: docsVoiceReleaseBadge
};
export const voiceMessagePage: DocsComponentPageMeta = {
	id: 'voice-message',
	usage: {
		title: 'Usage',
		description:
			'Pass an audio URL or Blob as src. When waveform is omitted or empty, the component generates it automatically. You can also pass duration and waveform from GVoiceRecorder or server metadata to skip decoding. GVoiceMessage owns its Blob URL and releases it on source changes or unmount. Play and pause preserve the current playback position. No autoplay.'
	},
	examples: {
		title: 'Examples',
		description:
			'Click or drag the waveform to seek. Arrow keys move by five seconds; Home and End use the native range control. The played part is highlighted smoothly. For URLs with unknown duration, provide duration in seconds. Automatic generation fetches and decodes the complete audio, so remote URLs must allow CORS. Supplied waveform data skips that work. Requests share a bounded in-memory cache (32 cached URL results, five-minute lifetime); use immutable or versioned URLs. Blob results are weakly cached. Up to two jobs run concurrently. A baseline remains visible while generating or if decoding fails; playback is independent. Set autoWaveform to false to disable generation. Exposed methods: play(), pause(), seek(seconds).'
	}
};
export const voiceMessageApi: DocsComponentApi = {
	id: 'voice-message',
	title: 'GVoiceMessage',
	group: 'data-display',
	description: voiceMessageCatalog.description,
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
			defaultValue: "'l'",
			description: 'Size of the playback button.'
		},
		{
			name: 'autoWaveform',
			type: 'boolean',
			defaultValue: 'true',
			description:
				'Generate the waveform from src when no nonempty waveform is provided. Set false to avoid downloading/decoding audio for visualization.'
		},
		{
			name: 'errorMessages',
			type: 'VoiceErrorMessages',
			defaultValue: '{}',
			description:
				'Localized messages keyed by permission-denied, device-unavailable, unsupported, recording-failed or playback-failed. Error events provide a VoiceError with code and cause.'
		},
		{
			name: 'src',
			type: 'string | Blob',
			description:
				'Required audio URL or Blob. Caller-provided URLs are never revoked.'
		},
		{
			name: 'waveform',
			type: 'readonly number[]',
			defaultValue: '[]',
			description:
				'Optional normalized full-message amplitudes (0-1). Nonempty data takes priority and skips automatic decoding. Use VoiceRecording.waveform or server metadata.'
		},
		{
			name: 'duration',
			type: 'number',
			defaultValue: '0',
			description:
				'Fallback duration in seconds when audio metadata is unavailable or infinite. When zero, a successfully decoded waveform also supplies duration.'
		},
		{
			name: 'disabled',
			type: 'boolean',
			defaultValue: 'false',
			description: 'Disables controls and pauses active playback.'
		},
		{
			name: 'playLabel',
			type: 'string',
			defaultValue: "'Play voice message'",
			description: 'Accessible play button name.'
		},
		{
			name: 'pauseLabel',
			type: 'string',
			defaultValue: "'Pause voice message'",
			description: 'Accessible pause button name.'
		},
		{
			name: 'seekLabel',
			type: 'string',
			defaultValue: "'Seek voice message'",
			description: 'Accessible waveform slider name.'
		}
	],
	emits: ['play', 'pause', 'ended']
		.map((name) => ({
			name,
			type: '() => void',
			description: `Native audio ${name} notification.`
		}))
		.concat([
			{
				name: 'waveform-ready',
				type: '(waveform: readonly number[]) => void',
				description:
					'Automatic waveform is ready, including cache hits. The application can retain it as message metadata.'
			},
			{
				name: 'waveform-error',
				type: '(error: Error) => void',
				description:
					'Nonfatal fetch or decode failure. Playback remains available; the main error event is reserved for audio playback.'
			},
			{
				name: 'error',
				type: '(error: VoiceError) => void',
				description: 'Audio loading or playback failure.'
			}
		]),
	cssVariables: [
		{
			name: '--g-voice-waveform-bar-width',
			type: 'CSS length',
			defaultValue: '3px',
			description: 'Thickness of each playback waveform bar.'
		},
		{
			name: '--g-voice-waveform-height',
			type: 'CSS length',
			defaultValue: 'var(--g-token-voice-track-height)',
			description: 'Height of the playback waveform track.'
		},
		{
			name: '--g-voice-message-width',
			type: 'CSS length',
			defaultValue: '360px',
			description: 'Message width, constrained to its container.'
		}
	],
	examples: [
		{
			id: 'voice-message-url',
			label: 'Audio from a server',
			code: '<g-voice-message :src="message.audioUrl" />'
		},
		{
			id: 'voice-message-basic',
			label: 'Basic',
			code: '<g-voice-message :src="recording.blob" :duration="recording.duration" :waveform="recording.waveform" />'
		}
	]
};
