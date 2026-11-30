const normalize = (value: number) =>
	Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

/** Preserve transients when reducing a complete recording to display bars. */
export const resampleWaveform = (values: readonly number[], count = 90) =>
	Array.from({ length: count }, (_, index) => {
		const from = Math.floor((index * values.length) / count);
		const to = Math.max(
			from + 1,
			Math.ceil(((index + 1) * values.length) / count)
		);
		let peak = 0;
		for (let sample = from; sample < to; sample++)
			peak = Math.max(peak, normalize(values[sample] ?? 0));
		return peak;
	});

/** Full-take history; coarsen long recordings rather than retaining unbounded data. */
export const createRecordingWaveform = () => {
	let values: number[] = [];
	let interval = 80;
	let pending = 0;
	let peak = 0;
	const compact = () => {
		values = values
			.filter((_, index) => index % 2 === 0)
			.map((value, index) => Math.max(value, values[index * 2 + 1] ?? 0));
		interval *= 2;
	};
	const append = (level: number, deltaMs: number) => {
		if (!Number.isFinite(deltaMs) || deltaMs <= 0) return;
		peak = Math.max(peak, normalize(level));
		pending += Math.min(deltaMs, 250);
		if (pending < interval) return;
		if (values.length >= 4096) compact();
		if (pending < interval) return;
		values.push(peak);
		pending %= interval;
		peak = 0;
	};
	const finish = () => {
		if (pending > 0) {
			if (values.length >= 4096) compact();
			return [...values, peak];
		}
		return [...values];
	};
	return { append, finish };
};

export const formatVoiceTime = (seconds: number) => {
	const value = Number.isFinite(seconds)
		? Math.max(0, Math.floor(seconds))
		: 0;
	return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
};

/** Peak RMS per display bin; keep stereo channels separate to avoid phase cancellation. */
export const audioBufferWaveform = (
	buffer: Pick<AudioBuffer, 'length' | 'numberOfChannels' | 'getChannelData'>,
	count = 90
): readonly number[] => {
	const result = new Array<number>(count).fill(0);
	for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
		const samples = buffer.getChannelData(channel);
		for (let bar = 0; bar < count; bar++) {
			const from = Math.floor((bar * buffer.length) / count);
			const to = Math.min(
				buffer.length,
				Math.max(
					from + 1,
					Math.ceil(((bar + 1) * buffer.length) / count)
				)
			);
			let peak = 0;
			for (let start = from; start < to; start += 1024) {
				const end = Math.min(to, start + 1024);
				let sum = 0;
				for (let index = start; index < end; index++) {
					const value = samples[index] ?? 0;
					if (Number.isFinite(value)) sum += value * value;
				}
				peak = Math.max(peak, Math.sqrt(sum / (end - start)));
			}
			result[bar] = Math.max(result[bar]!, normalize((peak - 0.005) * 8));
		}
	}
	return result;
};
