import type { VoiceErrorMessages } from '@/types/voice';
import { propsFactory } from '@/utils/propsFactory';
import type { ExtractPropTypes, PropType } from 'vue';

export const makeVoiceMessageProps = propsFactory({
	src: { type: [String, Object] as PropType<string | Blob>, required: true },
	waveform: { type: Array as PropType<readonly number[]>, default: () => [] },
	autoWaveform: { type: Boolean, default: true },
	duration: { type: Number, default: 0 },
	disabled: Boolean,
	errorMessages: {
		type: Object as PropType<VoiceErrorMessages>,
		default: () => ({})
	},
	playLabel: { type: String, default: 'Play voice message' },
	pauseLabel: { type: String, default: 'Pause voice message' },
	seekLabel: { type: String, default: 'Seek voice message' }
});
export type GVoiceMessageProps = ExtractPropTypes<
	ReturnType<typeof makeVoiceMessageProps>
>;
