import { propsFactory } from '@/utils/propsFactory';
import {
	makeVoiceRecorderProps,
	type GVoiceRecorderLayout
} from '../GVoiceRecorder/types';
import type { VoiceRecording } from '@/use/voiceRecorder';
import type { ExtractPropTypes, PropType } from 'vue';
export const makeVoiceComposerProps = propsFactory({
	...makeVoiceRecorderProps(),
	recorderLayout: Object as PropType<GVoiceRecorderLayout>,
	modelValue: {
		type: Object as PropType<VoiceRecording | null>,
		default: null
	},
	sending: Boolean,
	sendLabel: { type: String, default: 'Send voice message' },
	deleteLabel: { type: String, default: 'Delete recording' },
	playLabel: { type: String, default: 'Play voice message' },
	pauseLabel: { type: String, default: 'Pause voice message' },
	seekLabel: { type: String, default: 'Seek voice message' }
});
export type GVoiceComposerProps = ExtractPropTypes<
	ReturnType<typeof makeVoiceComposerProps>
>;
