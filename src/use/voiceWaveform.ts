import { shallowRef } from 'vue';

export const VOICE_WAVEFORM_WIDTH = 360;
export const VOICE_WAVEFORM_HEIGHT = 48;
export const VOICE_WAVEFORM_BAR_STEP = 4;
export const VOICE_WAVEFORM_MAX_BARS =
	VOICE_WAVEFORM_WIDTH / VOICE_WAVEFORM_BAR_STEP;
const SAMPLE_INTERVAL = 80;

/** Bounded peak history: one bar per 80ms, independent of display frame rate. */
export const useVoiceWaveform = () => {
	const samples = shallowRef<readonly number[]>([]);
	const totalSamples = shallowRef(0);
	let pendingMs = 0;
	let peak = 0;
	const append = (level: number, deltaMs: number) => {
		if (
			!Number.isFinite(level) ||
			!Number.isFinite(deltaMs) ||
			deltaMs <= 0
		)
			return;
		peak = Math.max(peak, Math.min(1, Math.max(0, level)));
		pendingMs += deltaMs;
		if (pendingMs < SAMPLE_INTERVAL) return;
		// Do not invent historical samples after a background-tab pause.
		pendingMs %= SAMPLE_INTERVAL;
		samples.value = [
			...samples.value.slice(-(VOICE_WAVEFORM_MAX_BARS - 1)),
			peak
		];
		totalSamples.value++;
		peak = 0;
	};
	const reset = () => {
		samples.value = [];
		totalSamples.value = 0;
		pendingMs = 0;
		peak = 0;
	};
	return { samples, totalSamples, append, reset };
};

export const toVoiceWaveformBars = (samples: readonly number[]) =>
	samples.map((level, index) => {
		const normalized = Number.isFinite(level)
			? Math.min(1, Math.max(0, level))
			: 0;
		const x = index * VOICE_WAVEFORM_BAR_STEP + VOICE_WAVEFORM_BAR_STEP / 2;
		const center = VOICE_WAVEFORM_HEIGHT / 2;
		const halfHeight = 1 + normalized * (center - 3);
		return { x, top: center - halfHeight, bottom: center + halfHeight };
	});

export const toVoiceWaveformPath = (samples: readonly number[]) =>
	toVoiceWaveformBars(samples)
		.map(({ x, top, bottom }) => `M${x},${top}V${bottom}`)
		.join(' ');
