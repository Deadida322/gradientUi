import Usage from './usage.vue';
import usageCode from './usage.vue?raw';
import Limit from './limit.vue';
import limitCode from './limit.vue?raw';
import States from './states.vue';
import statesCode from './states.vue?raw';
import Control from './control.vue';
import Material from './material.vue';
import materialCode from './material.vue?raw';
import controlCode from './control.vue?raw';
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
		id: 'voice-recorder-material',
		label: 'Reactive material',
		component: Material,
		code: toPublicExampleCode(materialCode)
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
