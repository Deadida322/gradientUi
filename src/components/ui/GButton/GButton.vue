<script setup lang="ts">
	import { computed, useAttrs } from 'vue';
	import GGradient from '../GGradient/GGradient.vue';
	import GIcon from '@/components/ui/GIcon/GIcon.vue';
	import type { PLASlots } from '@/types/CommonTypes';
	import { makeButtonProps } from './types';
	import { useActionSurface } from '@/use/actionSurface';
	import usePx from '@/use/px';
	import { useLinkTagName } from '@/use/routerLink';
	import { useResponsiveComponentProps } from '@/use/responsive';

	defineOptions({ inheritAttrs: false });

	const slots = defineSlots<PLASlots>();
	const attrs = useAttrs();

	const props = defineProps(
		makeButtonProps({
			borderWidth: undefined,
			borderRadius: 4,
			placement: 'center'
		})
	);

	const responsiveProps = useResponsiveComponentProps(props, [
		'size',
		'stretch'
	]);
	const computedBorderRadius = usePx(props.borderRadius);
	const resolvedBorderWidth = computed(
		() =>
			props.borderWidth ??
			(props.variant === 'glass' || props.glow || props.animateGlow
				? 1
				: 0)
	);
	const computedRipple = computed(() => {
		if (props.disabled || props.ripple === false) return false;
		if (typeof props.ripple === 'object') {
			return {
				...props.ripple,
				disabled: props.ripple.disabled || props.disabled
			};
		}

		return props.ripple;
	});
	const { tagName, tagAttrs } = useLinkTagName(props, 'button');
	const gradientProps = computed(() => {
		const {
			to: _to,
			morphInput: _morphInput,
			stretch: _stretch,
			responsive: _responsive,
			...surfaceProps
		} = props;

		return surfaceProps;
	});
	const {
		actionSurfaceClasses,
		resolvedColor,
		resolvedState,
		surfaceStyles,
		surfaceMaterialMorphBlobClasses,
		surfaceMaterialMorphClasses,
		surfaceOverlayClasses,
		surfaceUnderlayClasses,
		surfaceTextureClasses,
		surfaceContentClasses,
		hasSurfaceOverlay,
		hasSurfaceTexture,
		hasSurfaceUnderlay,
		morphBlobs,
		morphEnabled,
		getMorphBlobStyle
	} = useActionSurface(responsiveProps, 'g-button');
</script>

<template>
	<g-gradient
		v-gradient-icon="{ disabled: !props.gradientIcon }"
		class="g-gradient"
		:class="{ 'g-button-stretch': responsiveProps.stretch }"
		v-bind="{
			...gradientProps,
			color: resolvedColor,
			state: resolvedState
		}"
		:border-width="resolvedBorderWidth">
		<component
			:is="tagName"
			v-ripple="computedRipple"
			class="g-button"
			:class="[
				actionSurfaceClasses,
				{
					'g-button_icon': iconButton || isIconButton
				}
			]"
			:style="[
				surfaceStyles,
				{ '--g-button-radius': computedBorderRadius }
			]"
			v-bind="{ ...tagAttrs, ...attrs }">
			<span
				v-if="hasSurfaceUnderlay"
				:class="surfaceUnderlayClasses"></span>
			<span
				v-if="morphEnabled"
				:class="surfaceMaterialMorphClasses"
				aria-hidden="true">
				<span
					v-for="(blob, index) in morphBlobs"
					:key="index"
					:class="surfaceMaterialMorphBlobClasses"
					:style="getMorphBlobStyle(blob)"></span>
			</span>
			<span
				v-if="hasSurfaceOverlay"
				:class="surfaceOverlayClasses"></span>
			<span
				v-if="hasSurfaceTexture"
				:class="surfaceTextureClasses"></span>
			<span
				class="g-button__content"
				:class="surfaceContentClasses">
				<span
					v-if="(slots.prepend || prepend) && !iconButton"
					class="g-button__prepend">
					<slot name="prepend">
						<g-icon :icon="prepend"></g-icon>
					</slot>
				</span>
				<span class="g-button__label">
					<slot>
						<template v-if="!iconButton">
							{{ label }}
						</template>
						<g-icon
							v-else-if="iconButton"
							:icon="iconButton">
						</g-icon>
					</slot>
				</span>
				<span
					v-if="(slots.append || append) && !iconButton"
					class="g-button__append">
					<slot name="append">
						<g-icon :icon="append"></g-icon>
					</slot>
				</span>
			</span>
		</component>
	</g-gradient>
</template>

<style lang="scss">
	@use '@/styles/mixins/action-surface' as actionSurface;
	@use '@/styles/mixins/rounded' as rounded;
	@use '@/styles/mixins/variants' as variants;
	@use '@/styles/mixins/base' as base;
	@use '@/styles/mixins/sizes' as size;
	@use '@/styles/mixins/truncate' as truncate;

	.g-button {
		@include base.base-component('g-button');

		--g-size-gap: var(--g-token-button-gap);
		--g-size-padding-y-s: var(--g-token-button-padding-y-s);
		--g-size-padding-x-s: var(--g-token-button-padding-x-s);
		--g-size-padding-y-m: var(--g-token-button-padding-y-m);
		--g-size-padding-x-m: var(--g-token-button-padding-x-m);
		--g-size-padding-y-l: var(--g-token-button-padding-y-l);
		--g-size-padding-x-l: var(--g-token-button-padding-x-l);
		--g-size-padding-y-xl: var(--g-token-button-padding-y-xl);
		--g-size-padding-x-xl: var(--g-token-button-padding-x-xl);
		--g-size-font-size-s: var(--g-token-button-font-size-s);
		--g-size-font-size-m: var(--g-token-button-font-size-m);
		--g-size-font-size-l: var(--g-token-button-font-size-l);
		--g-size-font-size-xl: var(--g-token-button-font-size-xl);
		--g-size-line-height: var(--g-token-button-line-height);
		--g-token-icon-size-m: var(--g-token-button-icon-size);

		border-radius: var(--g-button-radius);
		font: inherit;
		text-decoration: none;

		&__content {
			display: inline-flex;
			gap: inherit;
			align-items: center;
			justify-content: center;

			min-width: 0;
		}

		&__prepend,
		&__append {
			display: inline-flex;
			flex: 0 0 auto;
			align-items: center;
			justify-content: center;
		}

		&_disabled {
			cursor: not-allowed;
			opacity: var(--g-token-opacity-disabled);
		}

		&.g-button_icon {
			--g-button-icon-padding: var(--g-size-padding-y-m);
			--g-button-icon-side: calc(
				var(--g-size-line-height) + 2 * var(--g-button-icon-padding)
			);

			flex: 0 0 auto;
			justify-content: center;

			box-sizing: border-box;
			width: var(--g-button-icon-side);
			height: var(--g-button-icon-side);
			padding: 0;

			@each $size in s, m, l, xl {
				&.g-button_#{$size} {
					--g-button-icon-padding: var(--g-size-padding-y-#{$size});
				}
			}
		}

		&__label {
			min-width: 0;
			line-height: var(--g-token-line-height-md);
		}

		&:not(.g-button_icon) &__label {
			@include truncate.truncate;
		}

		&_icon &__label {
			display: inline-flex;
			flex: 0 0 auto;
			align-items: center;
			justify-content: center;

			line-height: 1;
		}
	}

	@include size.size-s('g-button');
	@include size.size-m('g-button');
	@include size.size-l('g-button');
	@include size.size-xl('g-button');
	@include rounded.rounded('g-button');
	@include actionSurface.action-surface-layers('g-button', true);
	@include actionSurface.action-state-overrides('g-button');
	@include variants.variant-gradient('g-button');
	@include variants.variant-tonal('g-button');
	@include variants.variant-text('g-button');
	@include variants.variant-glass('g-button');
	@include variants.variant-outlined('g-button');

	.g-gradient.g-button-stretch {
		width: 100%;

		.g-button {
			width: 100%;
			min-width: 0;
		}
	}
</style>
