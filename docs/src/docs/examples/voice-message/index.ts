import Usage from '../voice-recorder/usage.vue';
import usageCode from '../voice-recorder/usage.vue?raw';
import Sample from './sample.vue';
import sampleCode from './sample.vue?raw';
import type { DocsLiveExample } from '@docs/types';
import { toPublicExampleCode } from '@docs/utils/code';
export const voiceMessageUsageExample: DocsLiveExample = {
	id: 'voice-message-usage',
	label: 'Record and play back',
	component: Usage,
	code: toPublicExampleCode(usageCode)
};
export const voiceMessageExamples: DocsLiveExample[] = [
	{
		id: 'voice-message-sample',
		label: 'Sample audio, pause and seek',
		component: Sample,
		code: toPublicExampleCode(sampleCode)
	}
];
