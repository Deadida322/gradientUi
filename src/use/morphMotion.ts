import {
	computed,
	onMounted,
	ref,
	shallowRef,
	toValue,
	watchEffect,
	type MaybeRefOrGetter
} from 'vue';
import {
	createGradientMorphController,
	type GradientMorphInput
} from '@gradient-ui/gradient-engine/effects';
import type { GradientMorphBlob, GradientMorphOptions } from '@/theme';

/** Runtime adapter; material generation stays independent of live input. */
export const useMorphMotion = (options: {
	blobs: MaybeRefOrGetter<readonly GradientMorphBlob[]>;
	morph: MaybeRefOrGetter<GradientMorphOptions | undefined>;
	input: MaybeRefOrGetter<Partial<GradientMorphInput> | undefined>;
}) => {
	const mounted = ref(false);
	const reduced = ref(false);
	onMounted(() => {
		mounted.value = true;
	});
	const mode = computed(() => toValue(options.morph)?.mode ?? 'auto');
	const manual = computed(() => mode.value !== 'auto');
	watchEffect((cleanup) => {
		if (!mounted.value || !manual.value) return;
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => {
			reduced.value = media.matches;
		};
		update();
		media.addEventListener('change', update);
		cleanup(() => media.removeEventListener('change', update));
	});
	const transforms = shallowRef<readonly string[]>([]);
	const indexes = computed(
		() =>
			new Map(toValue(options.blobs).map((blob, index) => [blob, index]))
	);
	const controller = computed(() =>
		createGradientMorphController(toValue(options.blobs), {
			...toValue(options.morph)?.motion,
			mode: mode.value === 'controlled' ? 'controlled' : 'reactive'
		})
	);
	watchEffect((cleanup) => {
		if (
			!mounted.value ||
			!manual.value ||
			reduced.value ||
			!toValue(options.blobs).length
		)
			return;
		const active = controller.value;
		let previous = performance.now();
		let frame = 0;
		const tick = (now: number) => {
			active.setInput({
				energy: 0,
				x: 0,
				y: 0,
				...toValue(options.input)
			});
			transforms.value = active.update(now - previous);
			previous = now;
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		cleanup(() => {
			cancelAnimationFrame(frame);
			transforms.value = [];
		});
	});
	const getMotionStyle = (blob: GradientMorphBlob) =>
		manual.value
			? {
					animation: 'none',
					transform: reduced.value
						? 'translate(-50%, -50%)'
						: (transforms.value[indexes.value.get(blob) ?? -1] ??
							'translate(-50%, -50%)')
				}
			: {};
	return { getMotionStyle };
};
