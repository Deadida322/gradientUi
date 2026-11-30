import Usage from './usage.vue';
import usageCode from './usage.vue?raw';
import type { DocsLiveExample } from '@docs/types';
import { toPublicExampleCode } from '@docs/utils/code';
export const voiceComposerUsageExample: DocsLiveExample = {
	id: 'voice-composer-usage',
	label: 'Record, review and send',
	component: Usage,
	code: toPublicExampleCode(usageCode)
};
export const voiceComposerExamples: DocsLiveExample[] = [];
