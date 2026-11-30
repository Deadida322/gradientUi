import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useVoiceRecorder } from '../../src/use/voiceRecorder';

vi.mock('vue', async (original) => ({
	...(await original<typeof import('vue')>()),
	onBeforeUnmount: vi.fn()
}));
const track = { stop: vi.fn(), addEventListener: vi.fn() };
const stream = { getTracks: () => [track] };
const getUserMedia = vi.fn();

class Recorder {
	static isTypeSupported = () => true;
	state = 'inactive';
	mimeType = 'audio/webm';
	ondataavailable?: (event: { data: Blob }) => void;
	onstop?: () => void;
	onerror?: () => void;
	constructor() {}
	start() {
		this.state = 'recording';
	}
	stop() {
		this.state = 'inactive';
		queueMicrotask(() => {
			this.ondataavailable?.({ data: new Blob(['audio']) });
			this.onstop?.();
		});
	}
}
const close = vi.fn(async () => undefined);
const make = () => {
	const onRecord = vi.fn(),
		onError = vi.fn();
	return {
		...useVoiceRecorder({
			maxDuration: () => 0,
			onRecord,
			onError,
			onFrame: vi.fn()
		}),
		onRecord,
		onError
	};
};
beforeEach(() => {
	vi.clearAllMocks();
	getUserMedia.mockResolvedValue(stream);
	vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
	vi.stubGlobal('MediaRecorder', Recorder);
	vi.stubGlobal(
		'requestAnimationFrame',
		vi.fn(() => 1)
	);
	vi.stubGlobal('cancelAnimationFrame', vi.fn());
	vi.stubGlobal(
		'AudioContext',
		class {
			resume = async () => undefined;
			close = close;
			createAnalyser = () => ({
				fftSize: 1024,
				getFloatTimeDomainData: vi.fn()
			});
			createMediaStreamSource = () => ({ connect: vi.fn() });
		}
	);
});
afterEach(() => vi.unstubAllGlobals());
it('returns playable audio data and releases capture on stop', async () => {
	const voice = make();
	await voice.start();
	expect(voice.state.value).toBe('recording');
	voice.stop();
	await Promise.resolve();
	expect(voice.onRecord.mock.calls[0][0].blob.size).toBeGreaterThan(0);
	expect(voice.onRecord.mock.calls[0][0].mimeType).toBe('audio/webm');
	expect(track.stop).toHaveBeenCalled();
	expect(close).toHaveBeenCalled();
	expect(voice.state.value).toBe('idle');
});
it('discards cancelled recordings', async () => {
	const voice = make();
	await voice.start();
	voice.cancel();
	await Promise.resolve();
	expect(voice.onRecord).not.toHaveBeenCalled();
	expect(track.stop).toHaveBeenCalled();
});
it('releases a late microphone permission result after cancellation', async () => {
	let resolve!: (value: typeof stream) => void;
	getUserMedia.mockReturnValue(
		new Promise((done) => {
			resolve = done;
		})
	);
	const voice = make();
	const starting = voice.start();
	await Promise.resolve();
	voice.cancel();
	resolve(stream);
	await starting;
	expect(track.stop).toHaveBeenCalled();
	expect(voice.state.value).toBe('idle');
	expect(voice.onRecord).not.toHaveBeenCalled();
});
it('reports denied permissions and cleans up the audio context', async () => {
	getUserMedia.mockRejectedValue(
		new DOMException('Permission denied', 'NotAllowedError')
	);
	const voice = make();
	await voice.start();
	expect(voice.onError.mock.calls[0][0].code).toBe('permission-denied');
	expect(close).toHaveBeenCalled();
	expect(voice.state.value).toBe('idle');
});
