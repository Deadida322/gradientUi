<script setup lang="ts">
	import { onMounted, onBeforeUnmount, ref } from 'vue';
	import { createGradientModelFromColor } from '../../../packages/gradient-engine/src/core';
	import {
		createGradientMorphBlobs,
		createGradientMorphController
	} from '../../../packages/gradient-engine/src/effects';

	const energy = ref(0);
	const x = ref(0);
	const y = ref(0);
	const blobs = createGradientMorphBlobs(
		createGradientModelFromColor('#704bfd')
	);
	const transforms = ref(blobs.map(() => 'translate(-50%, -50%)'));
	let frame = 0;
	onMounted(() => {
		const reducedMotion = window.matchMedia(
			'(prefers-reduced-motion: reduce)'
		);
		const controller = createGradientMorphController(blobs);
		let last = performance.now();
		const tick = (now: number) => {
			controller.setInput({
				energy: energy.value,
				x: x.value,
				y: y.value
			});
			transforms.value = reducedMotion.matches
				? blobs.map(() => 'translate(-50%, -50%)')
				: controller.update(now - last);
			last = now;
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
	});
	onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
	<section class="reactive-morph">
		<h3>Reactive morph</h3>
		<p>
			Simulate voice energy and device tilt. Your application can supply
			the same signals from audio or motion sensors.
		</p>
		<div
			class="reactive-morph__preview"
			aria-hidden="true">
			<span
				v-for="(blob, index) in blobs"
				:key="index"
				:style="{
					left: `${blob.x}%`,
					top: `${blob.y}%`,
					width: `${blob.size}%`,
					background: blob.color,
					transform: transforms[index]
				}" />
		</div>
		<label
			>Energy {{ energy
			}}<input
				v-model.number="energy"
				type="range"
				min="0"
				max="1"
				step="0.01"
		/></label>
		<label
			>Tilt X {{ x
			}}<input
				v-model.number="x"
				type="range"
				min="-1"
				max="1"
				step="0.01"
		/></label>
		<label
			>Tilt Y {{ y
			}}<input
				v-model.number="y"
				type="range"
				min="-1"
				max="1"
				step="0.01"
		/></label>
	</section>
</template>

<style scoped lang="scss">
	.reactive-morph {
		display: grid;
		gap: var(--g-token-space-4);

		label {
			display: grid;
			gap: var(--g-token-space-2);
		}

		&__preview {
			isolation: isolate;
			position: relative;

			overflow: hidden;

			height: 280px;
			border-radius: var(--g-token-overlay-radius);

			background: var(--g-token-color-surface);

			span {
				position: absolute;

				aspect-ratio: 1;
				border-radius: 50%;

				opacity: 0.75;
				filter: blur(32px);
			}
		}
	}
</style>
