import Usage from './usage.vue';
import usageCode from './usage.vue?raw';
import Morph from './morph.vue';
import morphCode from './morph.vue?raw';
import type { DocsLiveExample } from '@docs/types';
import { toPublicExampleCode } from '@docs/utils/code';

export const skeletonUsageExample: DocsLiveExample = {
	id: 'skeleton-usage',
	label: 'Usage',
	component: Usage,
	code: toPublicExampleCode(usageCode)
};
export const skeletonExamples: DocsLiveExample[] = [
	{
		id: 'morph',
		label: 'Blurred morph',
		component: Morph,
		code: toPublicExampleCode(morphCode)
	}
];
