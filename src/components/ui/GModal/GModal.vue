<script setup lang="ts">
	import { computed } from 'vue';
	import { useBottomSheet } from '@/use/bottomSheet';
	import GButton from '@/components/ui/GButton/GButton.vue';
	import GText from '@/components/ui/GText/GText.vue';
	import { BaseOverlay } from '../BaseOverlay';
	import { makeModalProps } from './types';

	const props = defineProps(makeModalProps());
	const slots = defineSlots<{
		default?: (props: {
			close: () => void;
			dismiss: () => void;
		}) => unknown;
		header?: (props: { close: () => void; dismiss: () => void }) => unknown;
		footer?: (props: { close: () => void; dismiss: () => void }) => unknown;
		actions?: (props: {
			close: () => void;
			dismiss: () => void;
		}) => unknown;
		title?: () => unknown;
		text?: () => unknown;
	}>();
	const emit = defineEmits<{
		'update:modelValue': [value: boolean];
	}>();

	const {
		sheetHeight,
		dragging,
		sheetStyle,
		resetSheet,
		startDrag,
		moveDrag,
		endDrag,
		cancelDrag,
		toggleSheet
	} = useBottomSheet({
		open: () => props.modelValue,
		dismissible: () => !props.persistent && !props.disabled
	});
	const updateOpen = (value: boolean) => {
		if (!value) resetSheet();
		emit('update:modelValue', value);
	};

	const toUnit = (
		value: string | number | null | undefined,
		fallback?: string
	) => {
		if (value === null || value === undefined || value === '') {
			return fallback;
		}

		return typeof value === 'number' ? `${value}px` : value;
	};

	const modalStyle = computed(() => ({
		...sheetStyle.value,
		width: props.fullscreen
			? 'calc(100vw - (var(--g-modal-fullscreen-inset) * 2))'
			: toUnit(props.width),
		maxWidth: props.fullscreen
			? 'calc(100vw - (var(--g-modal-fullscreen-inset) * 2))'
			: toUnit(props.maxWidth),
		height: props.fullscreen
			? 'calc(100vh - (var(--g-modal-fullscreen-inset) * 2))'
			: undefined,
		maxHeight: props.fullscreen
			? 'calc(100vh - (var(--g-modal-fullscreen-inset) * 2))'
			: 'min(88vh, 960px)'
	}));
</script>

<template>
	<base-overlay
		v-bind="props"
		:class="{
			'g-modal-overlay_sheet': props.mobileSheet && !props.fullscreen
		}"
		@update:model-value="updateOpen">
		<template #default="{ close, dismiss }">
			<section
				class="g-modal"
				:class="{
					'g-modal_fullscreen': props.fullscreen,
					'g-modal_sheet': props.mobileSheet && !props.fullscreen,
					'g-modal_dragging': dragging,
					'g-modal_scrollable': props.scrollable
				}"
				:style="modalStyle"
				role="dialog"
				aria-modal="true">
				<button
					v-if="props.mobileSheet && !props.fullscreen"
					type="button"
					class="g-modal__grabber"
					:class="{ 'g-modal__grabber_dragging': dragging }"
					aria-label="Toggle sheet height; swipe down to close"
					:aria-pressed="!!sheetHeight"
					@pointerdown="startDrag"
					@pointermove="moveDrag"
					@pointerup="endDrag($event, dismiss)"
					@pointercancel="cancelDrag"
					@lostpointercapture="cancelDrag"
					@click="toggleSheet">
					<span />
				</button>
				<header
					v-if="
						slots.header ||
						slots.title ||
						slots.text ||
						props.title ||
						props.text ||
						!props.hideClose
					"
					class="g-modal__header">
					<div class="g-modal__heading">
						<slot
							name="header"
							:close="close"
							:dismiss="dismiss">
							<g-text
								v-if="slots.title || props.title"
								type="h-6"
								class="g-modal__title">
								<slot name="title">{{ props.title }}</slot>
							</g-text>
							<g-text
								v-if="slots.text || props.text"
								type="subtitle-2"
								class="g-modal__text">
								<slot name="text">{{ props.text }}</slot>
							</g-text>
						</slot>
					</div>

					<g-button
						v-if="!props.hideClose"
						size="s"
						variant="text"
						color="on-surface"
						icon-button="close"
						class="g-modal__close"
						aria-label="Close modal"
						@click="dismiss" />
				</header>

				<div class="g-modal__body">
					<slot
						:close="close"
						:dismiss="dismiss" />
				</div>

				<footer
					v-if="slots.footer || slots.actions"
					class="g-modal__footer">
					<slot
						name="footer"
						:close="close"
						:dismiss="dismiss">
						<div class="g-modal__actions">
							<slot
								name="actions"
								:close="close"
								:dismiss="dismiss" />
						</div>
					</slot>
				</footer>
			</section>
		</template>
	</base-overlay>
</template>

<style scoped lang="scss">
	@use '@/styles/mixins/overlay-surface' as overlaySurface;
	@use '@/styles/mixins/scrollbar' as scrollbar;
	@use '@/styles/mixins/bottom-sheet' as bottomSheet;

	.g-modal {
		--g-modal-fullscreen-inset: var(--g-token-space-4);
		--g-token-overlay-padding: var(--g-token-space-5);

		overflow: hidden;
		display: flex;
		flex-direction: column;

		box-sizing: border-box;
		border-radius: calc(var(--g-token-overlay-radius) + 10px);

		color: var(--g-token-color-on-surface);

		@include overlaySurface.overlay-surface;

		&__grabber {
			display: none;
		}

		@include bottomSheet.surface;

		&_fullscreen {
			border-radius: calc(var(--g-token-overlay-radius) + 12px);
		}

		&__header {
			display: flex;
			gap: var(--g-token-space-3);
			align-items: flex-start;
			justify-content: space-between;

			padding-bottom: var(--g-token-space-4);
		}

		&__heading {
			display: flex;
			flex: 1 1 auto;
			flex-direction: column;
			gap: var(--g-token-space-2);

			min-width: 0;
		}

		&__title {
			font-weight: var(--g-token-font-weight-bold);
			color: var(--g-token-color-on-surface);
		}

		&__text {
			color: color-mix(
				in srgb,
				var(--g-token-color-on-surface) 70%,
				transparent
			);
		}

		&__close {
			flex: 0 0 auto;
		}

		&__body {
			flex: 1 1 auto;
			min-height: 0;
		}

		&_scrollable &__body {
			overflow: auto;
			overscroll-behavior: contain;
			padding-right: 2px;

			@include scrollbar.tonal-scrollbar;
		}

		&__footer {
			padding-top: var(--g-token-space-4);
		}

		&__actions {
			display: flex;
			flex-wrap: wrap;
			gap: var(--g-token-space-3);
			justify-content: flex-end;
		}
	}
</style>

<style lang="scss">
	@use '@/styles/mixins/bottom-sheet' as bottomSheet;

	.base-overlay.g-modal-overlay_sheet {
		@include bottomSheet.overlay;
	}
</style>
