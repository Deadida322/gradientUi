import {
	COLOR_SEEDS,
	createGradientMaterial
} from '@gradient-ui/gradient-engine';
import type { CreatedDesignTokens } from '@gradient-ui/gradient-engine/design-tokens';
import { channelsToRgb } from './figmaColor';
import { gradientPaintFromModel } from './figmaGradient';

// Shared data also lets the local MCP bridge register existing component styles.
export const PAINT_SOURCE_NAMESPACE = 'gradient_ui';
export const PAINT_SOURCE_KEY = 'paint-source-v1';

export type LinkedPaintSource =
	| { kind: 'style'; name: string }
	| {
			kind: 'preset';
			color: string;
			recipe: 'neonDuo' | 'auroraRadial';
	  }
	| { kind: 'glass'; color: string; layer: 'tint' | 'highlight' };

export interface LinkedPaintDefinition {
	version: 1;
	sources: LinkedPaintSource[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null;

const isSource = (value: unknown): value is LinkedPaintSource => {
	if (!isRecord(value)) return false;
	if (value.kind === 'style') return typeof value.name === 'string';
	if (typeof value.color !== 'string') return false;
	if (value.kind === 'glass') {
		return value.layer === 'tint' || value.layer === 'highlight';
	}
	return (
		value.kind === 'preset' &&
		(value.recipe === 'neonDuo' || value.recipe === 'auroraRadial')
	);
};

const readDefinition = (style: PaintStyle): LinkedPaintDefinition | null => {
	const stored = style.getSharedPluginData(
		PAINT_SOURCE_NAMESPACE,
		PAINT_SOURCE_KEY
	);
	if (!stored) return null;
	try {
		const data: unknown = JSON.parse(stored);
		return isRecord(data) &&
			data.version === 1 &&
			Array.isArray(data.sources) &&
			data.sources.length === style.paints.length &&
			data.sources.every(isSource)
			? { version: 1, sources: data.sources }
			: null;
	} catch {
		return null;
	}
};

const isGradient = (paint: Paint): paint is GradientPaint =>
	'gradientStops' in paint;

const toColorName = (name: string) =>
	name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

const getColor = (tokens: CreatedDesignTokens, name: string): RGB | null => {
	const channels =
		name === 'source'
			? tokens.tokens.theme.primary
			: tokens.tokens.colors[toColorName(name)];
	return channels ? channelsToRgb(channels) : null;
};

const mix = (first: RGB, second: RGB, amount: number): RGB => ({
	r: first.r * amount + second.r * (1 - amount),
	g: first.g * amount + second.g * (1 - amount),
	b: first.b * amount + second.b * (1 - amount)
});

const resolvePaint = (
	paint: Paint,
	source: LinkedPaintSource,
	tokens: CreatedDesignTokens,
	styles: Map<string, PaintStyle>
): Paint | null => {
	if (!isGradient(paint)) return null;
	if (source.kind === 'glass') {
		const color = getColor(tokens, source.color);
		if (!color) return null;
		const mixed =
			source.layer === 'highlight'
				? mix(color, { r: 1, g: 1, b: 1 }, 0.42)
				: mix(color, channelsToRgb(tokens.tokens.theme.surface), 0.7);
		return {
			...paint,
			gradientStops: paint.gradientStops.map((stop) => ({
				...stop,
				color: { ...mixed, a: stop.color.a }
			}))
		};
	}
	let generated: GradientPaint | undefined;
	if (source.kind === 'style') {
		generated = styles.get(source.name)?.paints.find(isGradient);
	} else {
		const seed =
			source.color === 'source'
				? tokens.seed
				: (COLOR_SEEDS[
						toColorName(source.color) as keyof typeof COLOR_SEEDS
					] ??
					tokens.colorSystem.palettes[toColorName(source.color)]
						?.colors[500]);
		if (!seed) return null;
		const model = createGradientMaterial(seed, {
			recipe: source.recipe,
			effects: false,
			animations: false
		}).gradient.model;
		if (model) generated = gradientPaintFromModel(model);
	}
	if (!generated || generated.type !== paint.type) return null;
	// Preserve each component's CSS geometry; only the generated stops change.
	return { ...paint, gradientStops: generated.gradientStops };
};

export const syncLinkedPaintStyles = (
	tokens: CreatedDesignTokens,
	styles: Map<string, PaintStyle>
) => {
	let count = 0;
	for (const style of styles.values()) {
		const definition = readDefinition(style);
		if (!definition) continue;
		const paints = style.paints.map((paint, index) =>
			resolvePaint(paint, definition.sources[index], tokens, styles)
		);
		// A removed source must not partially rewrite a multi-layer material.
		if (paints.some((paint) => paint === null)) continue;
		style.paints = paints.filter((paint): paint is Paint => paint !== null);
		count += 1;
	}
	return count;
};
