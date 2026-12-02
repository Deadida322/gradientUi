import type {
	DocsComponentApi,
	DocsComponentCatalogItem
} from './componentApi';
import type { DocsComponentPageMeta } from '@docs/types';
import { docs140ReleaseBadge } from './releaseBadges';

export const skeletonCatalog: DocsComponentCatalogItem = {
	id: 'skeleton',
	title: 'GSkeleton',
	group: 'feedback',
	description:
		'Content placeholders with neutral pulse or large blurred morphing blobs.',
	to: '/docs/components/skeleton',
	badge: docs140ReleaseBadge
};
export const skeletonApi: DocsComponentApi = {
	id: 'skeleton',
	title: 'GSkeleton',
	group: 'feedback',
	description: skeletonCatalog.description,
	props: [
		{
			name: 'variant',
			type: "'standard' | 'morph'",
			defaultValue: "'standard'",
			description: 'Neutral pulse or blurred gradient blobs.'
		},
		{
			name: 'shape',
			type: "'text' | 'rect' | 'circle'",
			defaultValue: "'text'",
			description:
				'Placeholder shape. Give circles equal width and height.'
		},
		{
			name: 'width',
			type: 'number | string',
			description: 'CSS width; numbers use pixels.'
		},
		{
			name: 'height',
			type: 'number | string',
			description: 'CSS height; numbers use pixels.'
		},
		{
			name: 'color',
			type: 'GColor',
			defaultValue: "'primary'",
			description: 'Theme color or gradient for morph blobs.'
		},
		{
			name: 'loading',
			type: 'boolean',
			defaultValue: 'true',
			description:
				'Replace the placeholder with default slot content when false.'
		},
		{
			name: 'animated',
			type: 'boolean',
			defaultValue: 'true',
			description: 'Enable animation. Respects reduced motion.'
		},
		{
			name: 'ariaLabel',
			type: 'string',
			defaultValue: "'Loading...'",
			description: 'Accessible loading status label.'
		}
	],
	slots: [
		{
			name: 'default',
			type: 'slot',
			description: 'Loaded content. Only mounted when loading is false.'
		}
	],
	cssVariables: [
		{
			name: '--g-skeleton-blur',
			type: 'length',
			defaultValue: '28px',
			description: 'Morph blob blur radius.'
		},
		{
			name: '--g-skeleton-blob-opacity',
			type: 'number',
			defaultValue: '0.7',
			description: 'Morph layer opacity.'
		},
		{
			name: '--g-skeleton-duration',
			type: 'time',
			defaultValue: '1.8s',
			description: 'Pulse animation duration.'
		},
		{
			name: '--g-skeleton-morph-duration',
			type: 'time',
			defaultValue: 'engine-generated',
			description:
				'Override the gradient-engine blob animation durations.'
		}
	],
	examples: []
};
export const skeletonPage: DocsComponentPageMeta = {
	id: 'skeleton',
	usage: {
		title: 'Usage',
		description:
			'Match placeholders to the dimensions of the expected content. Use loading to switch to the default slot. For a group of decorative placeholders, set aria-hidden on them and announce loading on their parent.'
	},
	examples: {
		title: 'Examples',
		description:
			'Standard neutral placeholders and large softly blurred gradient blobs. Morph uses gradient-engine blobs and registered CSS animations and stops when reduced motion is requested.'
	}
};
