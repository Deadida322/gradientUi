import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref, shallowRef } from 'vue';
import { useVoiceMessageWaveform } from '../../src/use/voiceMessageWaveform';
const mocks = vi.hoisted(() => ({
	mount: () => {},
	unmount: () => {},
	acquire: vi.fn()
}));
vi.mock('vue', async (original) => ({
	...(await original<typeof import('vue')>()),
	onMounted: (fn: () => void) => {
		mocks.mount = fn;
	},
	onBeforeUnmount: (fn: () => void) => {
		mocks.unmount = fn;
	}
}));
vi.mock('../../src/use/audioWaveformLoader', () => ({
	acquireAudioWaveform: mocks.acquire
}));
const data = { waveform: [0.2, 0.8], duration: 3 };
beforeEach(() => {
	mocks.acquire.mockReset();
	vi.stubGlobal('document', { baseURI: 'https://app.test/messages/' });
});
afterEach(() => vi.unstubAllGlobals());
const setup = (provided: readonly number[] = [], auto = true) => {
	const src = shallowRef<string | Blob>('audio.wav'),
		waveform = ref(provided),
		enabled = ref(auto),
		onReady = vi.fn(),
		onError = vi.fn();
	const scope = effectScope();
	const result = scope.run(() =>
		useVoiceMessageWaveform({
			src: () => src.value,
			waveform: () => waveform.value,
			enabled: () => enabled.value,
			onReady,
			onError
		})
	)!;
	return {
		result,
		src,
		waveform,
		enabled,
		onReady,
		onError,
		mount: async () => {
			mocks.mount();
			await nextTick();
		},
		dispose: () => {
			mocks.unmount();
			scope.stop();
		}
	};
};
it('does no SSR work and skips supplied waveform data or disabled generation', async () => {
	const server = setup();
	expect(mocks.acquire).not.toHaveBeenCalled();
	server.dispose();
	const provided = setup([0.7]);
	await provided.mount();
	expect(provided.result.samples.value).toEqual([0.7]);
	provided.dispose();
	const disabled = setup([], false);
	await disabled.mount();
	disabled.dispose();
	expect(mocks.acquire).not.toHaveBeenCalled();
});
it('normalizes a relative URL and exposes generated samples and duration', async () => {
	const release = vi.fn();
	mocks.acquire.mockReturnValue({ promise: Promise.resolve(data), release });
	const voice = setup();
	await voice.mount();
	await nextTick();
	expect(mocks.acquire).toHaveBeenCalledWith(
		'https://app.test/messages/audio.wav'
	);
	expect(voice.result.samples.value).toEqual(data.waveform);
	expect(voice.result.duration.value).toBe(3);
	expect(voice.onReady).toHaveBeenCalledWith(data);
	voice.dispose();
	expect(release).toHaveBeenCalledTimes(1);
});
it('ignores stale decoding when source changes or server metadata arrives', async () => {
	let resolve!: (value: typeof data) => void;
	const release = vi.fn();
	mocks.acquire.mockReturnValueOnce({
		promise: new Promise((done) => {
			resolve = done;
		}),
		release
	});
	const voice = setup();
	await voice.mount();
	voice.waveform.value = [0.4];
	await nextTick();
	resolve(data);
	await nextTick();
	expect(release).toHaveBeenCalledTimes(1);
	expect(voice.result.samples.value).toEqual([0.4]);
	expect(voice.onReady).not.toHaveBeenCalled();
	voice.dispose();
});
it('releases source changes and ignores results after unmount', async () => {
	let resolve!: (value: typeof data) => void;
	const firstRelease = vi.fn(),
		secondRelease = vi.fn();
	mocks.acquire
		.mockReturnValueOnce({
			promise: new Promise((done) => {
				resolve = done;
			}),
			release: firstRelease
		})
		.mockReturnValueOnce({
			promise: Promise.resolve(data),
			release: secondRelease
		});
	const voice = setup();
	await voice.mount();
	voice.src.value = 'new.wav';
	await nextTick();
	await nextTick();
	expect(firstRelease).toHaveBeenCalledTimes(1);
	expect(voice.onReady).toHaveBeenCalledTimes(1);
	voice.dispose();
	resolve(data);
	await nextTick();
	expect(secondRelease).toHaveBeenCalledTimes(1);
	expect(voice.onReady).toHaveBeenCalledTimes(1);
});
it('treats decode and malformed URL failures as nonfatal enhancement errors', async () => {
	const error = new Error('CORS blocked');
	mocks.acquire.mockReturnValue({
		promise: Promise.reject(error),
		release: vi.fn()
	});
	const voice = setup();
	await voice.mount();
	await nextTick();
	expect(voice.onError).toHaveBeenCalledWith(error);
	expect(voice.result.samples.value).toEqual([]);
	voice.src.value = 'http://[';
	await nextTick();
	expect(voice.onError).toHaveBeenCalledTimes(2);
	voice.dispose();
});
