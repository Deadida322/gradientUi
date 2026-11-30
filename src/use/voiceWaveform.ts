import { shallowRef } from 'vue';

export const VOICE_WAVEFORM_WIDTH = 660;
export const VOICE_WAVEFORM_HEIGHT = 36;
export const DEFAULT_VOICE_WAVEFORM_BARS = 33;
const MAX_VOICE_WAVEFORM_BARS = 120;
export const resolveVoiceWaveformBarCount = (count: number) =>
	Number.isFinite(count)
		? Math.max(1, Math.min(MAX_VOICE_WAVEFORM_BARS, Math.round(count)))
		: DEFAULT_VOICE_WAVEFORM_BARS;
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
			...samples.value.slice(1 - MAX_VOICE_WAVEFORM_BARS),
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

export const toVoiceWaveformBars = (samples: readonly number[], step: number) =>
	samples.map((level, index) => {
		const normalized = Number.isFinite(level)
			? Math.min(1, Math.max(0, level))
			: 0;
		const x = (index + 0.5) * step;
		const center = VOICE_WAVEFORM_HEIGHT / 2;
		const halfHeight = 1 + normalized * (center - 3);
		return { x, top: center - halfHeight, bottom: center + halfHeight };
	});

export const toVoiceWaveformPath = (samples: readonly number[], step: number) =>
	toVoiceWaveformBars(samples, step)
		.map(({ x, top, bottom }) => `M${x},${top}V${bottom}`)
		.join(' ');
