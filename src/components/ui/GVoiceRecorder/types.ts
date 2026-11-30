import type { VoiceErrorMessages } from '@/types/voice';
import { propsFactory } from '@/utils/propsFactory';
import type { ExtractPropTypes, PropType } from 'vue';
export type { VoiceRecording } from '@/use/voiceRecorder';

export const makeVoiceRecorderProps = propsFactory({
	disabled: Boolean,
	errorMessages: {
		type: Object as PropType<VoiceErrorMessages>,
		default: () => ({})
	},
	requestingLabel: {
		type: String,
		default: 'Waiting for microphone access...'
	},
	preparingLabel: { type: String, default: 'Preparing audio...' },
	maxDuration: { type: Number, default: 60 },
	label: { type: String, default: 'Record voice message' },
	stopLabel: { type: String, default: 'Stop recording' },
	cancelLabel: { type: String, default: 'Cancel recording' }
});
export type GVoiceRecorderProps = ExtractPropTypes<
	ReturnType<typeof makeVoiceRecorderProps>
>;
