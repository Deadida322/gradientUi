import type { GradientMorphBlob } from '../types';

export interface GradientMorphInput {
	energy: number;
	x: number;
	y: number;
}

export interface GradientMorphControllerOptions {
	mode?: 'reactive' | 'controlled';
	/** Multiplier for audio-driven movement and scaling (0–3). */
	intensity?: number;
	/** Translation strength, independent of size pulsation (0-5). */
	movement?: number;
	/** Size pulsation strength (0-2). Zero keeps blob sizes fixed. */
	pulse?: number;
	/** Autonomous trajectory speed multiplier (0-5). */
	speed?: number;
	/** Smoothing time constants in milliseconds. */
	attack?: number;
	release?: number;
	reducedMotion?: boolean;
}

const finite = (value: number, min: number, max: number) =>
	Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : 0;

/** Framework-free: the host owns the clock, rendering and lifecycle. */
export const createGradientMorphController = (
	blobs: readonly GradientMorphBlob[],
	options: GradientMorphControllerOptions = {}
) => {
	let target: GradientMorphInput = { energy: 0, x: 0, y: 0 };
	let current: GradientMorphInput = { ...target };
	let time = 0;
	const setInput = (input: Partial<GradientMorphInput>) => {
		target = {
			energy: finite(input.energy ?? target.energy, 0, 1),
			x: finite(input.x ?? target.x, -1, 1),
			y: finite(input.y ?? target.y, -1, 1)
		};
	};
	const update = (deltaMs: number) => {
		const dt = finite(deltaMs, 0, 100);
		time += dt;
		for (const key of ['energy', 'x', 'y'] as const) {
			const duration =
				key === 'energy' && target.energy < current.energy
					? (options.release ?? 220)
					: (options.attack ?? 60);
			const alpha = 1 - Math.exp(-dt / Math.max(1, duration));
			current[key] += (target[key] - current[key]) * alpha;
		}
		return blobs.map((blob, index) => {
			if (options.reducedMotion) return 'translate(-50%, -50%)';
			const phase =
				(options.mode === 'controlled'
					? 0
					: (time / 1000) * finite(options.speed ?? 1, 0, 5)) +
				index * 2.4;
			const idle = options.mode === 'controlled' ? 0 : 0.12;
			const energy =
				current.energy * finite(options.intensity ?? 1, 0, 3);
			const amplitude = idle + energy * 0.8;
			const depth = 0.5 + (index % 3) * 0.25;
			const movement = finite(options.movement ?? 1, 0, 5);
			const x =
				Math.sin(phase * 0.7) * blob.dx * amplitude * movement +
				current.x * 18 * depth;
			const y =
				Math.cos(phase * 0.6) * blob.dy * amplitude * movement +
				current.y * 18 * depth;
			const scale =
				1 +
				energy *
					0.2 *
					Math.sin(phase) *
					finite(options.pulse ?? 1, 0, 2);
			return `translate(calc(-50% + ${x}%), calc(-50% + ${y}%)) scale(${scale})`;
		});
	};
	const reset = () => {
		target = { energy: 0, x: 0, y: 0 };
		current = { ...target };
		time = 0;
	};
	return { setInput, update, reset };
};
