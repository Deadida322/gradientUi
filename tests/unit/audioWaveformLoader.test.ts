import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createAudioWaveformLoader } from '../../src/use/audioWaveformLoader';
import { audioBufferWaveform } from '../../src/use/audioWaveform';
const buffer = (values = new Float32Array(2048).fill(0.1)) => ({
	length: values.length,
	duration: 2,
	numberOfChannels: 1,
	getChannelData: () => values
});
const decode = vi.fn();
const fetchAudio = vi.fn();
const response = () => ({
	ok: true,
	status: 200,
	arrayBuffer: async () => new ArrayBuffer(8)
});
beforeEach(() => {
	decode.mockReset().mockResolvedValue(buffer());
	fetchAudio.mockReset().mockResolvedValue(response());
	vi.stubGlobal('fetch', fetchAudio);
	vi.stubGlobal(
		'OfflineAudioContext',
		class {
			decodeAudioData = decode;
		}
	);
});
afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});
it('extracts visible RMS peaks, preserves transients and avoids stereo phase cancellation', () => {
	expect(audioBufferWaveform(buffer(new Float32Array(10)))).toEqual(
		new Array(90).fill(0)
	);
	const transient = new Float32Array(4096);
	transient.fill(0.1, 3072);
	expect(audioBufferWaveform(buffer(transient), 1)[0]).toBeCloseTo(0.76);
	const stereo = {
		length: 1024,
		numberOfChannels: 2,
		getChannelData: (channel: number) =>
			new Float32Array(1024).fill(channel ? -0.05 : 0.05)
	};
	expect(audioBufferWaveform(stereo, 1)[0]).toBeCloseTo(0.36);
});
it('shares in-flight URL work and caches only the derived result', async () => {
	const load = createAudioWaveformLoader();
	const a = load('https://audio.test/1'),
		b = load('https://audio.test/1');
	expect(a.promise).toBe(b.promise);
	const result = await a.promise;
	expect(result.duration).toBe(2);
	expect(result.waveform).toHaveLength(90);
	expect(Object.keys(result).sort()).toEqual(['duration', 'waveform']);
	const c = load('https://audio.test/1');
	expect(await c.promise).toBe(result);
	expect(fetchAudio).toHaveBeenCalledTimes(1);
	expect(decode).toHaveBeenCalledTimes(1);
	a.release();
	b.release();
	c.release();
});
it('reads a Blob directly and shares its identity cache', async () => {
	const load = createAudioWaveformLoader(),
		blob = new Blob(['audio']);
	const first = load(blob);
	await first.promise;
	first.release();
	const second = load(blob);
	await second.promise;
	second.release();
	expect(fetchAudio).not.toHaveBeenCalled();
	expect(decode).toHaveBeenCalledTimes(1);
});
it('keeps a shared fetch alive until its last subscriber releases it', async () => {
	fetchAudio.mockImplementation(
		(_: string, { signal }: { signal: AbortSignal }) =>
			new Promise((_, reject) =>
				signal.addEventListener('abort', () =>
					reject(new DOMException('Cancelled', 'AbortError'))
				)
			)
	);
	const load = createAudioWaveformLoader(),
		a = load('https://audio.test/1'),
		b = load('https://audio.test/1');
	const result = Promise.allSettled([a.promise, b.promise]);
	const signal = fetchAudio.mock.calls[0][1].signal as AbortSignal;
	a.release();
	expect(signal.aborted).toBe(false);
	b.release();
	b.release();
	expect(signal.aborted).toBe(true);
	expect((await result).every((value) => value.status === 'rejected')).toBe(
		true
	);
	fetchAudio.mockResolvedValue(response());
	const retry = load('https://audio.test/1');
	await retry.promise;
	retry.release();
	expect(fetchAudio).toHaveBeenCalledTimes(2);
});
it('bounds completed URL entries, expires them, and retries failed decodes', async () => {
	const load = createAudioWaveformLoader(1);
	const a = load('a');
	await a.promise;
	a.release();
	const b = load('b');
	await b.promise;
	b.release();
	const again = load('a');
	await again.promise;
	again.release();
	expect(decode).toHaveBeenCalledTimes(3);
	const now = Date.now();
	vi.spyOn(Date, 'now').mockReturnValue(now + 301_000);
	const expired = load('a');
	await expired.promise;
	expired.release();
	expect(decode).toHaveBeenCalledTimes(4);
	decode.mockRejectedValueOnce(new Error('Bad codec'));
	const bad = load('bad');
	await expect(bad.promise).rejects.toThrow('Bad codec');
	bad.release();
	const retry = load('bad');
	await retry.promise;
	retry.release();
});
it('runs two jobs at most and removes queued work on cancellation', async () => {
	const finish: Array<(value: ReturnType<typeof response>) => void> = [];
	fetchAudio.mockImplementation(
		() => new Promise((resolve) => finish.push(resolve))
	);
	const load = createAudioWaveformLoader();
	const a = load('a'),
		b = load('b'),
		c = load('c');
	expect(fetchAudio).toHaveBeenCalledTimes(2);
	const cancelled = expect(c.promise).rejects.toMatchObject({
		name: 'AbortError'
	});
	c.release();
	await cancelled;
	finish.forEach((resolve) => resolve(response()));
	await Promise.all([a.promise, b.promise]);
	a.release();
	b.release();
	expect(fetchAudio).toHaveBeenCalledTimes(2);
});
