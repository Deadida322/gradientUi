import type {
	DocsComponentApi,
	DocsComponentCatalogItem
} from './componentApi';
import type { DocsComponentPageMeta } from '@docs/types';
import { docsVoiceReleaseBadge } from './releaseBadges';
export const voiceComposerCatalog: DocsComponentCatalogItem = {
	id: 'voice-composer',
	title: 'GVoiceComposer',
	group: 'form',
	description: 'Record, review, delete and send a voice-message draft.',
	to: '/docs/components/voice-composer',
	badge: docsVoiceReleaseBadge
};
export const voiceComposerPage: DocsComponentPageMeta = {
	id: 'voice-composer',
	usage: {
		title: 'Usage',
		description:
			'Use v-model for the local VoiceRecording draft. Stop creates a preview; Send emits the draft without clearing it. Upload in your application and clear the model only after success. A failed upload keeps the recording available for retry.'
	},
	examples: {
		title: 'Behaviour',
		description:
			'Delete clears the draft and returns focus to the microphone. Recording completion focuses Play. The sending prop locks editing and playback during upload. Labels and errorMessages are customizable. No upload or microphone request occurs automatically.'
	}
};
export const voiceComposerApi: DocsComponentApi = {
	id: 'voice-composer',
	title: 'GVoiceComposer',
	group: 'form',
	description: voiceComposerCatalog.description,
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
			description: 'Size of the composer buttons.'
		},
		{
			name: 'waveformBars',
			type: 'number',
			defaultValue: '33',
			description: 'Number of live bars at a track width of 240px.'
		},
		{
			name: 'recorderLayout',
			type: 'GVoiceRecorderLayout',
			description:
				'Controls which elements the recorder shows. Takes precedence over layout when both are supplied.'
		},
		{
			name: 'modelValue',
			type: 'VoiceRecording | null',
			defaultValue: 'null',
			description:
				'Optional v-model draft. Works locally without v-model.'
		},
		{
			name: 'sending',
			type: 'boolean',
			defaultValue: 'false',
			description:
				'Locks the draft and displays a sending indicator. Controlled by the application.'
		},
		{
			name: 'disabled',
			type: 'boolean',
			defaultValue: 'false',
			description: 'Disables controls and cancels pending capture.'
		},
		{
			name: 'maxDuration',
			type: 'number',
			defaultValue: '60',
			description: 'Recording limit in seconds. Zero removes the limit.'
		},
		{
			name: 'errorMessages',
			type: 'VoiceErrorMessages',
			defaultValue: '{}',
			description: 'Localized error messages indexed by VoiceErrorCode.'
		},
		...[
			'label',
			'stopLabel',
			'cancelLabel',
			'requestingLabel',
			'preparingLabel',
			'playLabel',
			'pauseLabel',
			'seekLabel',
			'deleteLabel',
			'sendLabel'
		].map((name) => ({
			name,
			type: 'string',
			description: 'Customizable accessible label.'
		}))
	],
	emits: [
		{
			name: 'update:modelValue',
			type: 'VoiceRecording | null',
			description: 'Draft changed.'
		},
		{
			name: 'record',
			type: 'VoiceRecording',
			description: 'Capture completed and preview is ready.'
		},
		{
			name: 'send',
			type: 'VoiceRecording',
			description:
				'Send requested. Caller owns upload, sending state and clearing.'
		},
		{ name: 'delete', type: 'void', description: 'Draft discarded.' },
		{ name: 'cancel', type: 'void', description: 'Capture cancelled.' },
		{
			name: 'error',
			type: 'VoiceError',
			description:
				'Typed capture or playback failure. Error extends the standard Error class.'
		}
	],
	cssVariables: [
		...[
			['width', '360px'],
			['control-size', '44px'],
			['track-height', '44px'],
			['gap', 'var(--g-token-space-2)'],
			['time-width', '10ch'],
			['time-font-size', 'var(--g-token-font-size-xs)'],
			['wave-color', 'var(--g-token-color-primary)'],
			['wave-muted-color', 'var(--g-token-color-on-surface)']
		].map(([name, defaultValue]) => ({
			name: `--g-token-voice-${name}`,
			type: 'CSS value',
			defaultValue,
			description: 'Shared by voice recorder, player and composer.'
		})),

		{
			name: '--g-voice-composer-width',
			type: 'CSS length',
			defaultValue: 'var(--g-token-voice-width)',
			description: 'Composer width, constrained by the parent.'
		}
	],
	examples: [
		{
			id: 'voice-composer-basic',
			label: 'Basic',
			code: '<g-voice-composer v-model="draft" :sending="uploading" @send="upload" />'
		}
	]
};
