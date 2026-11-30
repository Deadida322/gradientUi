<script setup lang="ts">
	import { computed, ref, watch } from 'vue';
	import { useVoiceWaveform } from '@/use/voiceWaveform';
	import GVoiceWaveform from '@/components/shared/GVoiceWaveform.vue';
	import type { VoiceError } from '@/types/voice';
	import { voiceErrorText } from '@/use/voiceError';
	import GVoiceActivity from '@/components/shared/GVoiceActivity.vue';
	import { formatVoiceTime } from '@/use/audioWaveform';
	import type { GradientMorphOptions } from '@/theme';
	import GButton from '../GButton/GButton.vue';
	import GIcon from '../GIcon/GIcon.vue';
	import { useVoiceRecorder, type VoiceRecording } from '@/use/voiceRecorder';
	import { makeVoiceRecorderProps } from './types';

	const root = ref<HTMLDivElement>();
	const focus = () =>
		root.value?.querySelector<HTMLButtonElement>('button')?.focus();
	const props = defineProps(makeVoiceRecorderProps());
	const emit = defineEmits<{
		record: [recording: VoiceRecording];
		error: [error: VoiceError];
		cancel: [];
	}>();
	const error = ref<VoiceError>();
	const errorText = computed(() =>
		error.value ? voiceErrorText(error.value, props.errorMessages) : ''
	);
	const energy = ref(0);
	const {
		samples,
		totalSamples,
		append: appendWaveform,
		reset: resetWaveform
	} = useVoiceWaveform();
	const reactiveMorph: GradientMorphOptions = {
		mode: 'reactive',
		blobCount: 6,
		blur: 2,
		contrast: 0.9,
		blendMode: 'normal',
		duration: 9200,
		opacity: 0.9,
		motion: {
			intensity: 2.5,
			movement: 3,
			pulse: 0.3,
			speed: 1,
			attack: 100,
			release: 180
		}
	};
	const idleMorph: GradientMorphOptions = {
		...reactiveMorph,
		mode: 'auto',
		duration: 18000,
		opacity: 0.5
	};
	const { state, elapsed, start, stop, cancel } = useVoiceRecorder({
		maxDuration: () => props.maxDuration,
		onRecord: (recording) => emit('record', recording),
		onError: (cause) => {
			error.value = cause;
			emit('error', cause);
		},
		onFrame: (level, deltaMs) => {
			energy.value = level;
			appendWaveform(level, deltaMs);
		}
	});
	const isRecording = computed(() => state.value === 'recording');
	const isBusy = computed(
		() => state.value === 'requesting' || state.value === 'stopping'
	);
	const statusText = computed(
		() =>
			({
				idle: props.label,
				requesting: props.requestingLabel,
				recording: 'Recording',
				stopping: props.preparingLabel
			})[state.value]
	);
	const discard = () => {
		cancel();
		resetWaveform();
		emit('cancel');
	};
	const begin = () => {
		if (props.disabled || state.value !== 'idle') return;
		error.value = undefined;
		energy.value = 0;
		resetWaveform();
		return start();
	};
	const toggle = () => {
		if (props.disabled) return;
		if (state.value === 'recording') stop();
		else if (state.value === 'idle') void begin();
	};
	watch(
		() => props.disabled,
		(disabled) => {
			if (disabled && state.value !== 'idle') discard();
		}
	);
	defineExpose({
		start: begin,
		stop,
		state,
		focus,
		cancel: discard
	});
</script>

<template>
	<div
		ref="root"
		class="g-voice-recorder"
		:class="{ 'g-voice-recorder_recording': isRecording }">
		<div class="g-voice-recorder__controls">
			<g-button
				class="g-voice-recorder__button"
				variant="glass"
				:backdrop-blur="2"
				:gradient-icon="false"
				:morph-options="isRecording ? reactiveMorph : idleMorph"
				:morph-input="{ energy }"
				rounded
				size="l"
				is-icon-button
				:disabled="props.disabled || isBusy"
				:aria-label="isRecording ? props.stopLabel : props.label"
				:aria-pressed="isRecording"
				:aria-busy="isBusy"
				@click="toggle">
				<g-voice-activity v-if="isBusy" />
				<g-icon
					v-else
					:icon="isRecording ? 'stop' : 'microphone'"
					:size="18"
					class="g-voice-recorder__icon" />
			</g-button>
			<g-voice-waveform
				class="g-voice-recorder__waveform"
				:samples="samples"
				:total-samples="totalSamples"
				live />
			<span
				class="g-voice-recorder__status"
				role="status">
				{{ statusText }}
			</span>
			<span
				class="g-voice-recorder__time"
				aria-label="Recording duration"
				>{{ formatVoiceTime(elapsed)
				}}<template v-if="props.maxDuration > 0">
					/ {{ formatVoiceTime(props.maxDuration) }}</template
				></span
			>
			<g-button
				class="g-voice-recorder__cancel"
				is-icon-button
				rounded
				size="l"
				icon-button="delete-outline"
				:gradient-icon="false"
				:disabled="
					props.disabled || state === 'idle' || state === 'stopping'
				"
				:aria-label="props.cancelLabel"
				:title="props.cancelLabel"
				variant="text"
				@click="discard" />
		</div>
		<span
			v-if="errorText"
			class="g-voice-recorder__error"
			role="alert"
			>{{ errorText }}</span
		>
	</div>
</template>

<style scoped lang="scss">
	@use '@/styles/mixins/voice' as voice;

	.g-voice-recorder {
		--g-voice-recorder-size: var(--g-token-voice-control-size);

		display: inline-flex;
		flex-direction: column;
		gap: var(--g-token-voice-gap);
		align-items: flex-start;

		width: var(--g-token-voice-width);
		max-width: 100%;

		color: var(--g-token-color-on-surface);

		&__controls {
			display: inline-flex;
			gap: var(--g-token-voice-gap);
			align-items: center;

			width: 100%;
			max-width: 100%;
		}

		&__waveform {
			flex: 1 1 auto;
			width: var(--g-voice-recorder-waveform-width, 240px);
		}

		:deep(.g-voice-recorder__cancel) {
			@include voice.control;
		}

		:deep(.g-voice-recorder__button) {
			--g-glass-backdrop-blur: 14px;
			--g-glass-highlight-opacity: 40%;
			--g-glass-surface-top-opacity: 8%;
			--g-glass-surface-bottom-opacity: 3%;

			position: relative;

			overflow: hidden;

			width: calc(
				var(--g-voice-recorder-size) - var(
						--g-gradient-border-left,
						0px
					) - var(--g-gradient-border-right, 0px)
			);
			height: calc(
				var(--g-voice-recorder-size) - var(
						--g-gradient-border-top,
						0px
					) - var(--g-gradient-border-bottom, 0px)
			);
			padding: 0;
			border-radius: 50%;
		}

		:deep(.g-button__surface-material-morph) {
			opacity: 0.6;
			mix-blend-mode: normal;
		}

		&__icon {
			position: relative;
			color: var(--g-token-color-on-surface);
		}

		&__time {
			@include voice.time;
		}

		&__error {
			color: var(--g-token-color-error);
			overflow-wrap: anywhere;
		}

		&__status {
			position: absolute;

			overflow: hidden;

			width: 1px;
			height: 1px;

			white-space: nowrap;

			clip-path: inset(50%);
		}
	}
</style>
