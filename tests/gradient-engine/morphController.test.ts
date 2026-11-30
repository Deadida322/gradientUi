import { expect, it } from 'vitest';
import { createGradientMorphController } from '../../packages/gradient-engine/src/effects/morphController';
import { toGradientMorphCSS } from '../../packages/gradient-engine/src/effects/morph';
import type { GradientModel } from '../../packages/gradient-engine/src/types';
import type { GradientMorphBlob } from '../../packages/gradient-engine/src/types';

const blobs: GradientMorphBlob[] = [
	{
		animationName: 'drift',
		blur: 20,
		color: '#704bfd',
		delay: 0,
		dx: 20,
		dx2: 10,
		dy: -12,
		dy2: 16,
		duration: 9000,
		opacity: 1,
		originX: '50%',
		originY: '50%',
		rotateMid: 90,
		rotateTo: 180,
		scaleMid: 1.1,
		scaleTo: 1.2,
		size: 50,
		x: 30,
		y: 50
	}
];

it('keeps automatic CSS animation and disables it for externally driven modes', () => {
	const model = { stops: [{ color: '#704bfd', offset: 0 }] } as GradientModel;
	expect(toGradientMorphCSS(model)).toContain(
		'ease-in-out infinite alternate'
	);
	expect(toGradientMorphCSS(model, { mode: 'reactive' })).toContain(
		'animation: none;'
	);
	expect(toGradientMorphCSS(model, { mode: 'controlled' })).toContain(
		'animation: none;'
	);
});
it('smooths consistently across frame rates', () => {
	const a = createGradientMorphController(blobs);
	const b = createGradientMorphController(blobs);
	a.setInput({ energy: 1, x: 1 });
	b.setInput({ energy: 1, x: 1 });
	const expected = a.update(100);
	for (let i = 0; i < 9; i++) b.update(10);
	const actual = b.update(10);
	expect(actual.length).toBe(expected.length);
	const numbers = (s: string) => s.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
	actual.forEach((s, i) =>
		numbers(s).forEach((n, j) =>
			expect(n).toBeCloseTo(numbers(expected[i])[j], 8)
		)
	);
});
it('controlled mode stays still after settling and reset restores it', () => {
	const controller = createGradientMorphController(blobs, {
		mode: 'controlled'
	});
	const baseline = controller.update(0);
	expect(controller.update(100)).toEqual(baseline);
	controller.setInput({ energy: 1, x: -1 });
	expect(controller.update(100)).not.toEqual(baseline);
	controller.reset();
	expect(controller.update(0)).toEqual(baseline);
});
it('handles invalid input and honours reduced motion', () => {
	const controller = createGradientMorphController(blobs);
	controller.setInput({ energy: NaN, x: Infinity, y: -99 });
	expect(controller.update(NaN).join()).not.toMatch(/NaN|Infinity/);
	const reduced = createGradientMorphController(blobs, {
		reducedMotion: true
	});
	reduced.setInput({ energy: 1 });
	expect(reduced.update(100)).toEqual(
		blobs.map(() => 'translate(-50%, -50%)')
	);
});
