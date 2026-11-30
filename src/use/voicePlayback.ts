import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import type { VoiceError, VoicePlaybackState } from '../types/voice';
import { toVoiceError } from './voiceError';
interface VoicePlaybackOptions {
	src: () => string | Blob;
	duration: () => number;
	disabled: () => boolean;
	onPlay?: () => void;
	onPause?: () => void;
	onEnded?: () => void;
	onError?: (error: VoiceError) => void;
}
/** Owns the audio source, playback state, animation clock and browser resources. */
export const useVoicePlayback = (options: VoicePlaybackOptions) => {
	const audio = ref<HTMLAudioElement>();
	const source = ref('');
	const state = ref<VoicePlaybackState>('loading');
	const starting = ref(false);
	const current = ref(0);
	const mediaDuration = ref(0);
	const error = ref<VoiceError>();
	const mounted = ref(false);
	const playing = computed(() => state.value === 'playing');
	let ownedUrl = '';
	let frame = 0;
	let operation = 0;
	const duration = computed(() => {
		const value =
			Number.isFinite(mediaDuration.value) && mediaDuration.value > 0
				? mediaDuration.value
				: options.duration();
		return Number.isFinite(value) ? Math.max(0, value) : 0;
	});
	const progress = computed(() =>
		duration.value > 0
			? Math.min(1, Math.max(0, current.value / duration.value))
			: 0
	);
	const sync = () => {
		if (!audio.value) return;
		current.value = Number.isFinite(audio.value.currentTime)
			? audio.value.currentTime
			: 0;
		mediaDuration.value = audio.value.duration;
	};
	const stopFrames = () => cancelAnimationFrame(frame);
	const pause = () => {
		operation++;
		starting.value = false;
		audio.value?.pause();
		stopFrames();
	};
	const onPlay = () => {
		if (!mounted.value || options.disabled() || audio.value?.paused) {
			pause();
			return;
		}
		state.value = 'playing';
		stopFrames();
		const tick = () => {
			sync();
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		options.onPlay?.();
	};
	const onPause = () => {
		stopFrames();
		sync();
		if (state.value === 'playing') {
			state.value = audio.value?.ended ? 'ended' : 'paused';
			options.onPause?.();
		}
	};
	const fail = (cause: unknown) => {
		if (!mounted.value || state.value === 'error') return;
		pause();
		error.value = toVoiceError(cause, 'playback-failed');
		state.value = 'error';
		options.onError?.(error.value);
	};
	const onAudioError = () => {
		if (source.value && audio.value?.error) fail(audio.value.error);
	};
	const onReady = () => {
		sync();
		if (state.value === 'loading') state.value = 'ready';
	};
	const play = async () => {
		if (
			!audio.value ||
			options.disabled() ||
			!source.value ||
			starting.value
		)
			return;
		const activeOperation = ++operation;
		starting.value = true;
		error.value = undefined;
		if (state.value === 'error') {
			state.value = 'loading';
			audio.value.load();
		}
		try {
			await audio.value.play();
		} catch (cause) {
			if (!mounted.value || operation !== activeOperation) return;
			if (cause instanceof Error && cause.name === 'AbortError') {
				state.value = 'paused';
			} else fail(cause);
		} finally {
			if (operation === activeOperation) starting.value = false;
		}
	};
	const toggle = () => {
		if (playing.value || starting.value) pause();
		else void play();
	};
	const seek = (seconds: number) => {
		if (
			!audio.value ||
			options.disabled() ||
			!duration.value ||
			!Number.isFinite(seconds)
		)
			return;
		try {
			audio.value.currentTime = Math.max(
				0,
				Math.min(duration.value, seconds)
			);
			sync();
		} catch {
			/* Media metadata is not available yet. */
		}
	};
	watch([options.src, mounted], () => {
		if (!mounted.value) return;
		pause();
		state.value = 'loading';
		current.value = 0;
		mediaDuration.value = 0;
		error.value = undefined;
		if (ownedUrl) URL.revokeObjectURL(ownedUrl);
		const input = options.src();
		ownedUrl = typeof input === 'string' ? '' : URL.createObjectURL(input);
		source.value = typeof input === 'string' ? input : ownedUrl;
	});
	watch(options.disabled, (disabled) => {
		if (disabled) pause();
	});
	onMounted(() => {
		mounted.value = true;
	});
	onBeforeUnmount(() => {
		mounted.value = false;
		pause();
		if (ownedUrl) URL.revokeObjectURL(ownedUrl);
	});
	const onEnded = () => {
		stopFrames();
		sync();
		state.value = 'ended';
		options.onEnded?.();
	};
	return {
		audio,
		source,
		state,
		playing,
		starting,
		current,
		duration,
		progress,
		error,
		play,
		pause,
		seek,
		toggle,
		sync,
		onReady,
		onPlay,
		onPause,
		onEnded,
		onAudioError
	};
};
