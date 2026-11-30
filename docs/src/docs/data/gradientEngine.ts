export const gradientEnginePath = '/docs/gradient-engine';

export const gradientEnginePages = [
	{
		label: 'Overview',
		title: 'Gradient engine',
		to: gradientEnginePath,
		description:
			'Generate deterministic CSS, SVG, canvas, shadow and Material gradient outputs from a shared framework-independent model.',
		anchors: [
			{ label: 'Explore the engine', href: '#topics' },
			{ label: 'What it generates', href: '#overview' },
			{ label: 'Workflow', href: '#workflow' }
		]
	},
	{
		label: 'Standalone engine',
		title: 'Standalone gradient engine',
		to: `${gradientEnginePath}/standalone`,
		description:
			'Build gradient models, choose color recipes and export CSS, SVG and canvas gradients.',
		anchors: [
			{ label: 'API layers', href: '#api-layers' },
			{ label: 'Recipes', href: '#recipes' },
			{ label: 'Formatter example', href: '#formats' }
		]
	},
	{
		label: 'Material integration',
		title: 'Gradient material integration',
		to: `${gradientEnginePath}/materials`,
		description:
			'Generate material tokens, effects and styles for Gradient UI surfaces.',
		anchors: [
			{ label: 'Material integration', href: '#material-integration' }
		]
	},
	{
		label: 'Playground',
		title: 'Gradient engine playground',
		to: `${gradientEnginePath}/playground`,
		description:
			'Experiment with gradients, shadows, filters and animation in live examples.',
		anchors: [{ label: 'Interactive playground', href: '#playground' }]
	},
	{
		label: 'API reference',
		title: 'Gradient engine API reference',
		to: `${gradientEnginePath}/reference`,
		description:
			'Look up engine functions and options for models, materials and morph effects.',
		anchors: [
			{ label: 'API surface', href: '#api' },
			{ label: 'Layers and functions', href: '#layers' },
			{ label: 'Core functions', href: '#functions' },
			{ label: 'Model options', href: '#model-options' },
			{ label: 'Material options', href: '#material-options' },
			{ label: 'Morph options', href: '#morph-options' }
		]
	}
];
