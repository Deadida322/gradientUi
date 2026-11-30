import type { CreatedDesignTokens } from '@gradient-ui/gradient-engine/design-tokens';
import { syncGradientPaintStyle } from './paintStyles';
import { toPaintStyleName } from './tokenNames';
import { createModelFromGeneratorSettings } from './generatorModel';
import { GENERATOR_PLUGIN_DATA_KEY, setGradientRelaunchData } from './relaunch';
import type { GeneratorSettings } from './protocol';

const canSetFills = (node: SceneNode): node is GeometryMixin & SceneNode =>
	'fills' in node;

const canSetStrokes = (node: SceneNode): node is GeometryMixin & SceneNode =>
	'strokes' in node;

export const applyMainGradientToSelection = async (
	tokens: CreatedDesignTokens
) => {
	const entries = Object.entries(tokens.gradientTokens.gradients);
	const entry =
		entries.find(([name, gradient]) => name === 'main' && gradient.model) ??
		entries.find(
			([name, gradient]) => name === 'glare' && gradient.model
		) ??
		entries.find(([, gradient]) => gradient.model);
	const main = entry?.[1];

	if (!main?.model) {
		throw new Error('No native gradient model was generated.');
	}

	let count = 0;
	const nodes = figma.currentPage.selection.filter(canSetFills);
	if (!nodes.length) return count;
	const style = await syncGradientPaintStyle(
		toPaintStyleName('Gradient', entry![0]),
		main.model
	);

	for (const node of nodes) {
		await node.setFillStyleIdAsync(style.id);
		node.setPluginData('gradient-ui.gradient', main.cssVar);
		node.setPluginData('gradient-ui.seed', tokens.seed);
		setGradientRelaunchData(node);
		count += 1;
	}

	return count;
};

export const applyCurrentGradientToSelection = async (
	settings: GeneratorSettings
) => {
	const model = createModelFromGeneratorSettings(settings);
	let count = 0;
	const nodes = figma.currentPage.selection.filter(canSetFills);
	if (!nodes.length) return count;
	const style = await syncGradientPaintStyle(
		toPaintStyleName('Gradient', 'main'),
		model
	);

	for (const node of nodes) {
		await node.setFillStyleIdAsync(style.id);
		node.setPluginData(GENERATOR_PLUGIN_DATA_KEY, JSON.stringify(settings));
		node.setPluginData('gradient-ui.seed', settings.seed);
		setGradientRelaunchData(node);
		count += 1;
	}

	return count;
};

export const applyCurrentGradientStrokeToSelection = async (
	settings: GeneratorSettings
) => {
	const model = createModelFromGeneratorSettings(settings);
	let count = 0;
	const nodes = figma.currentPage.selection.filter(canSetStrokes);
	if (!nodes.length) return count;
	const style = await syncGradientPaintStyle(
		toPaintStyleName('Gradient', 'main'),
		model
	);

	for (const node of nodes) {
		await node.setStrokeStyleIdAsync(style.id);

		if ('strokeWeight' in node && node.strokeWeight === 0) {
			node.strokeWeight = 2;
		}

		node.setPluginData(GENERATOR_PLUGIN_DATA_KEY, JSON.stringify(settings));
		node.setPluginData('gradient-ui.seed', settings.seed);
		setGradientRelaunchData(node);
		count += 1;
	}

	return count;
};
