import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import { useMorphMotion } from '../../src/use/morphMotion';
import type {
	GradientMorphBlob,
	GradientMorphOptions
} from '../../packages/gradient-engine/src/types';

vi.mock('vue', async (original) => ({
	...(await original<typeof import('vue')>()),
	onMounted: (callback: () => void) => callback()
}));
const blobs = [{ dx: 20, dy: 10 }] as GradientMorphBlob[];
let callbacks: Map<number, FrameRequestCallback>;
let id: number;
const query = {
	matches: false,
	addEventListener: vi.fn(),
	removeEventListener: vi.fn()
};
beforeEach(() => {
	id = 0;
	callbacks = new Map();
	vi.clearAllMocks();
	query.matches = false;
	vi.stubGlobal('window', { matchMedia: vi.fn(() => query) });
	vi.stubGlobal(
		'requestAnimationFrame',
		vi.fn((callback: FrameRequestCallback) => {
			callbacks.set(++id, callback);
			return id;
		})
	);
	vi.stubGlobal(
		'cancelAnimationFrame',
		vi.fn((frame: number) => callbacks.delete(frame))
	);
});
afterEach(() => vi.unstubAllGlobals());
it('does not start a JS loop in auto mode and disposes reactive mode', async () => {
	const morph = ref<GradientMorphOptions>();
	const scope = effectScope();
	const runtime = scope.run(() =>
		useMorphMotion({ blobs, morph, input: undefined })
	)!;
	expect(runtime.getMotionStyle(blobs[0])).toEqual({});
	expect(callbacks.size).toBe(0);
	expect(window.matchMedia).not.toHaveBeenCalled();
	morph.value = { mode: 'reactive' };
	await nextTick();
	expect(callbacks.size).toBe(1);
	morph.value = { mode: 'auto' };
	await nextTick();
	expect(callbacks.size).toBe(0);
	expect(query.removeEventListener).toHaveBeenCalled();
	scope.stop();
});
it('reads live signals without restarting the material animation', async () => {
	const input = ref({ energy: 0 });
	const scope = effectScope();
	const runtime = scope.run(() =>
		useMorphMotion({ blobs, morph: { mode: 'reactive' }, input })
	)!;
	const tick = (now: number) => {
		const [frame, callback] = [...callbacks][0];
		callbacks.delete(frame);
		callback(now);
	};
	const now = performance.now();
	tick(now + 16);
	const first = runtime.getMotionStyle(blobs[0]);
	input.value = { energy: 1 };
	await nextTick();
	expect(cancelAnimationFrame).not.toHaveBeenCalled();
	tick(now + 32);
	expect(runtime.getMotionStyle(blobs[0])).not.toEqual(first);
	expect(runtime.getMotionStyle(blobs[0]).animation).toBe('none');
	scope.stop();
	expect(callbacks.size).toBe(0);
});
it('uses a static pose without scheduling frames for reduced motion', () => {
	query.matches = true;
	const scope = effectScope();
	const runtime = scope.run(() =>
		useMorphMotion({
			blobs,
			morph: { mode: 'reactive' },
			input: { energy: 1 }
		})
	)!;
	expect(callbacks.size).toBe(0);
	expect(runtime.getMotionStyle(blobs[0]).transform).toBe(
		'translate(-50%, -50%)'
	);
	scope.stop();
});
