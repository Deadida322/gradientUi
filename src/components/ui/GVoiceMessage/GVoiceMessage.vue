<script setup lang="ts">
	import GButton from '../GButton/GButton.vue';
	import GIcon from '../GIcon/GIcon.vue';
	import GVoiceWaveform from '@/components/shared/GVoiceWaveform.vue';
	import { computed, ref } from 'vue';
	import type { VoiceError } from '@/types/voice';
	import { voiceErrorText } from '@/use/voiceError';
	import GVoiceActivity from '@/components/shared/GVoiceActivity.vue';
	import { formatVoiceTime } from '@/use/audioWaveform';
	import { useVoiceMessageWaveform } from '@/use/voiceMessageWaveform';
	import { useVoicePlayback } from '@/use/voicePlayback';
	import { makeVoiceMessageProps } from './types';
	const root = ref<HTMLDivElement>();
	const focus = () =>
		root.value?.querySelector<HTMLButtonElement>('button')?.focus();
	const props = defineProps(makeVoiceMessageProps());
	const emit = defineEmits<{
		play: [];
		pause: [];
		ended: [];
		error: [error: VoiceError];
		'waveform-ready': [waveform: readonly number[]];
		'waveform-error': [error: Error];
	}>();
	const { samples, duration: decodedDuration } = useVoiceMessageWaveform({
		src: () => props.src,
		waveform: () => props.waveform,
		enabled: () => props.autoWaveform,
		onReady: (data) => emit('waveform-ready', data.waveform),
		onError: (error) => emit('waveform-error', error)
	});
	const {
		audio,
		source,
		playing,
		starting,
		current,
		duration,
		progress,
		error,
		state,
		play,
		pause,
		seek,
		toggle,
		sync,
		onPlay,
		onPause,
		onEnded,
		onAudioError,
		onReady
	} = useVoicePlayback({
		src: () => props.src,
		duration: () =>
			props.duration > 0 ? props.duration : decodedDuration.value,
		disabled: () => props.disabled,
		onPlay: () => emit('play'),
		onPause: () => emit('pause'),
		onEnded: () => emit('ended'),
		onError: (error) => emit('error', error)
	});
	const errorText = computed(() =>
		error.value ? voiceErrorText(error.value, props.errorMessages) : ''
	);
	const onSeek = (event: Event) =>
		seek((event.target as HTMLInputElement).valueAsNumber);
	defineExpose({ play, pause, seek, state, focus });
</script>

<template>
	<div
		ref="root"
		class="g-voice-message"
		:class="{ 'g-voice-message_end': props.direction === 'end' }"
		:data-state="state">
		<div class="g-voice-message__content">
			<g-button
				class="g-voice-message__button"
				variant="text"
				is-icon-button
				rounded
				:size="props.size"
				:gradient-icon="false"
				:disabled="props.disabled || !source"
				:aria-busy="starting || state === 'loading'"
				:aria-label="playing ? props.pauseLabel : props.playLabel"
				:aria-pressed="playing"
				@click="toggle">
				<g-voice-activity v-if="starting || state === 'loading'" />
				<g-icon
					v-else
					:icon="playing ? 'pause' : 'play'"
					:size="24" />
			</g-button>
			<div class="g-voice-message__track">
				<input
					class="g-voice-message__seek"
					type="range"
					min="0"
					:max="duration || 1"
					step="0.1"
					:value="current"
					:disabled="props.disabled || !duration || !source"
					:aria-label="props.seekLabel"
					:aria-valuetext="`${formatVoiceTime(current)} of ${formatVoiceTime(duration)}`"
					@input="onSeek"
					@keydown.left.prevent="seek(current - 5)"
					@keydown.right.prevent="seek(current + 5)" />
				<g-voice-waveform
					class="g-voice-message__waveform"
					:samples="samples"
					:progress="progress" />
			</div>
			<span class="g-voice-message__time"
				>{{ formatVoiceTime(current) }} /
				{{ formatVoiceTime(duration) }}</span
			>
		</div>
		<span
			v-if="errorText"
			class="g-voice-message__error"
			role="alert"
			>{{ errorText }}</span
		>
		<audio
			ref="audio"
			:src="source || undefined"
			preload="metadata"
			@loadedmetadata="onReady"
			@durationchange="sync"
			@canplay="onReady"
			@timeupdate="sync"
			@play="onPlay"
			@pause="onPause"
			@ended="onEnded"
			@error="onAudioError" />
	</div>
</template>

<style scoped lang="scss">
	@use '@/styles/mixins/voice' as voice;

	.g-voice-message {
		width: var(--g-voice-message-width, var(--g-token-voice-width));
		max-width: 100%;
		color: var(--g-token-color-on-surface);

		&__content {
			display: flex;
			gap: var(--g-token-voice-gap);
			align-items: center;
			min-width: 0;
		}

		&__track {
			position: relative;
			flex: 1;
			min-width: 0;
			height: var(
				--g-voice-waveform-height,
				var(--g-token-voice-track-height)
			);
		}

		&__seek {
			cursor: pointer;

			position: absolute;
			z-index: 1;
			inset: 0;

			width: 100%;
			height: 100%;
			margin: 0;

			opacity: 0;
		}

		&__waveform {
			height: 100%;
		}

		&__seek:focus-visible + &__waveform {
			border-radius: var(--g-token-space-1);
			outline: 2px solid var(--g-token-color-primary);
			outline-offset: 2px;
		}

		&__time {
			@include voice.time;
		}

		&__error {
			display: block;
			color: var(--g-token-color-error);
			overflow-wrap: anywhere;
		}

		&_end &__content {
			flex-direction: row-reverse;
		}
	}
</style>
