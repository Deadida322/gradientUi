import { beforeEach, expect, it, vi } from 'vitest';
import { syncPaintStyles } from '../../packages/figma-plugin/src/paintStyles';
import { syncLinkedPaintStyles } from '../../packages/figma-plugin/src/linkedPaintStyles';
import {
	applyCurrentGradientToSelection,
	applyCurrentGradientStrokeToSelection
} from '../../packages/figma-plugin/src/selection';
import { createPluginTokens } from '../../packages/figma-plugin/src/tokenFactory';
import { DEFAULT_PLUGIN_SETTINGS } from '../../packages/figma-plugin/src/protocol';

let styles: PaintStyle[];
const tokens = createPluginTokens(DEFAULT_PLUGIN_SETTINGS);
const makeStyle = () => {
	const data = new Map<string, string>();
	const style = {
		id: String(styles.length),
		name: '',
		paints: [],
		getSharedPluginData: (namespace: string, key: string) =>
			data.get(`${namespace}/${key}`) ?? '',
		setSharedPluginData: (namespace: string, key: string, value: string) =>
			data.set(`${namespace}/${key}`, value)
	} as unknown as PaintStyle;
	styles.push(style);
	return style;
};
beforeEach(() => {
	styles = [];
	vi.stubGlobal('figma', {
		getLocalPaintStylesAsync: async () => styles,
		createPaintStyle: makeStyle,
		currentPage: { selection: [] }
	});
});

it('sync updates existing styles without creating duplicates or changing IDs', async () => {
	await syncPaintStyles(tokens);
	const ids = styles.map((style) => style.id);
	await syncPaintStyles(tokens);
	expect(styles.map((style) => style.id)).toEqual(ids);
});

it('fill and stroke commands bind the same persistent style', async () => {
	const node = {
		fills: [],
		strokes: [],
		strokeWeight: 0,
		setFillStyleIdAsync: vi.fn(),
		setStrokeStyleIdAsync: vi.fn(),
		setPluginData: vi.fn(),
		setRelaunchData: vi.fn()
	};
	figma.currentPage.selection = [node as unknown as SceneNode];
	await applyCurrentGradientToSelection(DEFAULT_PLUGIN_SETTINGS.generator);
	await applyCurrentGradientStrokeToSelection(
		DEFAULT_PLUGIN_SETTINGS.generator
	);
	expect(styles).toHaveLength(1);
	expect(node.setFillStyleIdAsync).toHaveBeenCalledWith(styles[0].id);
	expect(node.setStrokeStyleIdAsync).toHaveBeenCalledWith(styles[0].id);
	expect(node.strokeWeight).toBe(2);
});

it('recolors linked gradients while preserving geometry and glass transparency', async () => {
	await syncPaintStyles(tokens);
	const base = styles.find(
		(style) => style.name === 'Gradient UI/Theme Gradient/source'
	)!;
	const paint = base.paints[0] as GradientPaint;
	const style = makeStyle();
	const matrix: Transform = [
		[0.8, 0.2, 0],
		[-0.2, 0.8, 0.2]
	];
	style.paints = [
		{ ...paint, gradientTransform: matrix },
		{
			...paint,
			gradientStops: paint.gradientStops.map((stop) => ({
				...stop,
				color: { ...stop.color, a: 0.12 }
			}))
		}
	];
	style.setSharedPluginData(
		'gradient_ui',
		'paint-source-v1',
		JSON.stringify({
			version: 1,
			sources: [
				{ kind: 'style', name: base.name },
				{ kind: 'glass', color: 'source', layer: 'tint' }
			]
		})
	);
	const before = JSON.stringify(style.paints);
	expect(
		syncLinkedPaintStyles(
			tokens,
			new Map(styles.map((style) => [style.name, style]))
		)
	).toBe(1);
	expect((style.paints[0] as GradientPaint).gradientTransform).toEqual(
		matrix
	);
	expect(
		(style.paints[1] as GradientPaint).gradientStops.every(
			(stop) => stop.color.a === 0.12
		)
	).toBe(true);
	expect(JSON.stringify(style.paints)).not.toBe(before);
});

it('skips invalid definitions and missing sources without partially changing paints', async () => {
	await syncPaintStyles(tokens);
	const paint = styles.find(
		(style) => style.name === 'Gradient UI/Theme Gradient/source'
	)!.paints[0];
	for (const definition of [
		'broken json',
		JSON.stringify({
			version: 1,
			sources: [{ kind: 'style', name: 'missing' }]
		})
	]) {
		const style = makeStyle();
		style.paints = [paint];
		style.setSharedPluginData('gradient_ui', 'paint-source-v1', definition);
		const before = JSON.stringify(style.paints);
		syncLinkedPaintStyles(
			tokens,
			new Map(styles.map((style) => [style.name, style]))
		);
		expect(JSON.stringify(style.paints)).toBe(before);
	}
});
