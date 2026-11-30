import Usage from './usage.vue';
import usageCode from './usage.vue?raw';
import Limit from './limit.vue';
import limitCode from './limit.vue?raw';
import States from './states.vue';
import statesCode from './states.vue?raw';
import Control from './control.vue';
import controlCode from './control.vue?raw';
import Layout from './layout.vue';
import layoutCode from './layout.vue?raw';
import Waveform from './waveform.vue';
import waveformCode from './waveform.vue?raw';
import type { DocsLiveExample } from '@docs/types';
import { toPublicExampleCode } from '@docs/utils/code';

export const voiceRecorderUsageExample: DocsLiveExample = {
	id: 'voice-recorder-usage',
	label: 'Record and play back',
	component: Usage,
	code: toPublicExampleCode(usageCode)
};
export const voiceRecorderExamples: DocsLiveExample[] = [
	{
		id: 'voice-recorder-layout',
		label: 'Recording layout',
		component: Layout,
		code: toPublicExampleCode(layoutCode)
	},
	{
		id: 'voice-recorder-waveform',
		label: 'Waveform appearance',
		component: Waveform,
		code: toPublicExampleCode(waveformCode)
	},
	{
		id: 'voice-recorder-limit',
		label: 'Duration limit and cancellation',
		component: Limit,
		code: toPublicExampleCode(limitCode)
	},
	{
		id: 'voice-recorder-states',
		label: 'Disabled, labels and size',
		component: States,
		code: toPublicExampleCode(statesCode)
	},
	{
		id: 'voice-recorder-control',
		label: 'Programmatic control and errors',
		component: Control,
		code: toPublicExampleCode(controlCode)
	}
];
