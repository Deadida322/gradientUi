<script setup lang="ts">
	import { computed, useAttrs } from 'vue';
	import usePx from '@/use/px';
	import { useMaterial } from '@/use/material';
	import { makeSkeletonProps, type GSkeletonSlots } from './types';

	defineOptions({ inheritAttrs: false });
	const attrs = useAttrs();
	const props = defineProps(makeSkeletonProps());
	defineSlots<GSkeletonSlots>();
	const width = usePx(computed(() => props.width ?? ''));
	const height = usePx(computed(() => props.height ?? ''));
	const { gradientMaterialStyles, morphBlobs, getMorphBlobStyle } =
		useMaterial({
			color: () => props.color,
			recipe: () =>
				props.loading && props.variant === 'morph'
					? 'materialAction'
					: undefined,
			morph: () =>
				props.loading && props.variant === 'morph'
					? { blobCount: 6, scale: 1.8, duration: 5000, blur: 14 }
					: false
		});
	const styles = computed(() => [
		gradientMaterialStyles.value,
		{
			'--g-skeleton-width': width.value || undefined,
			'--g-skeleton-height': height.value || undefined
		}
	]);
</script>

<template>
	<div
		v-if="props.loading"
		class="g-skeleton"
		:class="[
			`g-skeleton_${props.variant}`,
			`g-skeleton_${props.shape}`,
			{ 'g-skeleton_animated': props.animated }
		]"
		:style="styles"
		role="status"
		aria-busy="true"
		:aria-label="props.ariaLabel"
		v-bind="attrs">
		<div
			v-if="props.variant === 'morph'"
			class="g-skeleton__blobs"
			aria-hidden="true">
			<span
				v-for="(blob, index) in morphBlobs"
				:key="index"
				class="g-skeleton__blob"
				:style="{
					...getMorphBlobStyle(blob),
					animationDuration: `var(--g-skeleton-morph-duration, ${typeof blob.duration === 'number' ? `${blob.duration}ms` : blob.duration})`
				}" />
		</div>
	</div>
	<slot v-else />
</template>

<style scoped lang="scss">
	.g-skeleton {
		isolation: isolate;
		position: relative;

		overflow: hidden;
		display: block;
		flex-shrink: 0;

		width: var(--g-skeleton-width, 100%);
		height: var(--g-skeleton-height, 1em);
		border-radius: var(--g-token-radius-sm);

		background: color-mix(
			in srgb,
			var(--g-token-color-on-surface) 10%,
			transparent
		);

		&_rect {
			height: var(--g-skeleton-height, 8rem);
			border-radius: var(--g-token-radius-md);
		}

		&_circle {
			width: var(--g-skeleton-width, var(--g-skeleton-height, 3rem));
			height: var(--g-skeleton-height, var(--g-skeleton-width, 3rem));
			border-radius: var(--g-token-radius-pill);
		}

		&_standard#{&}_animated {
			animation: g-skeleton-pulse var(--g-skeleton-duration, 1.8s)
				ease-in-out infinite;
		}

		&__blobs {
			pointer-events: none;

			position: absolute;
			inset: -30%;

			opacity: var(--g-skeleton-blob-opacity, 0.7);
			filter: blur(var(--g-skeleton-blur, 28px));
		}

		&__blob {
			position: absolute;
			transform-origin: var(--g-gradient-morph-origin-x)
				var(--g-gradient-morph-origin-y);
			transform: translate(-50%, -50%);

			aspect-ratio: 1;
			border-radius: var(--g-token-radius-pill);

			opacity: var(--g-gradient-morph-opacity);
			background: radial-gradient(
				circle,
				var(--g-gradient-morph-blob-color) 0%,
				transparent 72%
			);
			filter: blur(var(--g-gradient-morph-blur));
		}

		&_animated &__blob {
			animation-name: var(--g-gradient-morph-animation);
			animation-timing-function: ease-in-out;
			animation-iteration-count: infinite;
			animation-direction: alternate;
		}
	}

	@keyframes g-skeleton-pulse {
		50% {
			opacity: 0.45;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.g-skeleton,
		.g-skeleton__blob {
			animation: none !important;
		}
	}
</style>
