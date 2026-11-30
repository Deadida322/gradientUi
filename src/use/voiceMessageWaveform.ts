import {
	computed,
	onMounted,
	onBeforeUnmount,
	ref,
	shallowRef,
	watch
} from 'vue';
import {
	acquireAudioWaveform,
	type AudioWaveformData
} from './audioWaveformLoader';
interface VoiceMessageWaveformOptions {
	src: () => string | Blob;
	waveform: () => readonly number[];
	enabled: () => boolean;
	onReady?: (data: AudioWaveformData) => void;
	onError?: (error: Error) => void;
}
/** A waveform is optional enhancement: decode failures never block native playback. */
export const useVoiceMessageWaveform = (
	options: VoiceMessageWaveformOptions
) => {
	const mounted = ref(false);
	const generated = shallowRef<AudioWaveformData>();
	const loading = ref(false);
	const samples = computed(() =>
		options.waveform().length
			? options.waveform()
			: (generated.value?.waveform ?? [])
	);
	const duration = computed(() => generated.value?.duration ?? 0);
	watch(
		[
			options.src,
			() => options.waveform().length > 0,
			options.enabled,
			mounted
		],
		([input, supplied, enabled, ready], _, onCleanup) => {
			generated.value = undefined;
			loading.value = false;
			if (!ready || supplied || !enabled || !input) return;
			let request: ReturnType<typeof acquireAudioWaveform>;
			try {
				const source =
					typeof input === 'string'
						? new URL(input, document.baseURI).href
						: input;
				request = acquireAudioWaveform(source);
			} catch (cause) {
				options.onError?.(
					cause instanceof Error
						? cause
						: new Error('Unable to load waveform source.')
				);
				return;
			}
			let current = true;
			loading.value = true;
			onCleanup(() => {
				current = false;
				request.release();
			});
			void request.promise
				.then(
					(data) => {
						if (!current) return;
						generated.value = data;
						options.onReady?.(data);
					},
					(cause) => {
						if (!current) return;
						options.onError?.(
							cause instanceof Error
								? cause
								: new Error(
										'Unable to generate audio waveform.'
									)
						);
					}
				)
				.finally(() => {
					if (current) loading.value = false;
				});
		}
	);
	onMounted(() => {
		mounted.value = true;
	});
	onBeforeUnmount(() => {
		mounted.value = false;
	});
	return { samples, duration, loading };
};
