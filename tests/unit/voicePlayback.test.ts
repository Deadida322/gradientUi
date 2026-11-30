import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import { useVoicePlayback } from '../../src/use/voicePlayback';
const hooks = vi.hoisted(() => ({ mount: () => {}, unmount: () => {} }));
vi.mock('vue', async (original) => ({
	...(await original<typeof import('vue')>()),
	onMounted: (fn: () => void) => {
		hooks.mount = fn;
	},
	onBeforeUnmount: (fn: () => void) => {
		hooks.unmount = fn;
	}
}));
const revoke = vi.fn();
let nextUrl = 0;
beforeEach(() => {
	nextUrl = 0;
	vi.stubGlobal(
		'requestAnimationFrame',
		vi.fn(() => 1)
	);
	vi.stubGlobal('cancelAnimationFrame', vi.fn());
	vi.stubGlobal('URL', {
		createObjectURL: vi.fn(() => `blob:${++nextUrl}`),
		revokeObjectURL: revoke
	});
	revoke.mockClear();
});
afterEach(() => vi.unstubAllGlobals());
const setup = async (initial: string | Blob = new Blob(['audio'])) => {
	const scope = effectScope();
	const src = ref(initial),
		disabled = ref(false),
		onError = vi.fn();
	const player = scope.run(() =>
		useVoicePlayback({
			src: () => src.value,
			duration: () => 8,
			disabled: () => disabled.value,
			onError
		})
	)!;
	const native = {
		currentTime: 0,
		duration: 8,
		ended: false,
		pause: vi.fn(),
		play: vi.fn(async () => undefined),
		load: vi.fn()
	};
	player.audio.value = native as unknown as HTMLAudioElement;
	hooks.mount();
	await nextTick();
	return {
		player,
		native,
		src,
		disabled,
		onError,
		dispose: () => {
			hooks.unmount();
			scope.stop();
		}
	};
};
it('tracks ready, playing, paused and ended while preserving position', async () => {
	const { player, native, dispose } = await setup();
	expect(player.state.value).toBe('loading');
	player.onReady();
	expect(player.state.value).toBe('ready');
	player.onPlay();
	native.currentTime = 3;
	player.onPause();
	expect(player.state.value).toBe('paused');
	expect(player.current.value).toBe(3);
	player.onPlay();
	expect(player.state.value).toBe('playing');
	player.seek(99);
	expect(native.currentTime).toBe(8);
	player.onEnded();
	expect(player.state.value).toBe('ended');
	dispose();
});
it('ignores rejection from an invalidated source and revokes only owned URLs', async () => {
	const { player, native, src, onError, dispose } = await setup();
	let reject!: (error: Error) => void;
	native.play.mockImplementationOnce(
		() =>
			new Promise((_, fail) => {
				reject = fail;
			})
	);
	const pending = player.play();
	const owned = player.source.value;
	src.value = 'https://example.test/audio.wav';
	await nextTick();
	reject(new Error('Old source'));
	await pending;
	expect(onError).not.toHaveBeenCalled();
	expect(player.state.value).toBe('loading');
	expect(revoke).toHaveBeenCalledWith(owned);
	dispose();
	expect(revoke).toHaveBeenCalledTimes(1);
});
it('treats pause/disable during play and AbortError as cancellation', async () => {
	const { player, native, disabled, onError, dispose } = await setup();
	let reject!: (error: Error) => void;
	native.play.mockImplementationOnce(
		() =>
			new Promise((_, fail) => {
				reject = fail;
			})
	);
	const pending = player.play();
	disabled.value = true;
	await nextTick();
	reject(new DOMException('Interrupted', 'AbortError'));
	await pending;
	expect(player.starting.value).toBe(false);
	expect(onError).not.toHaveBeenCalled();
	expect(native.pause).toHaveBeenCalled();
	disabled.value = false;
	await nextTick();
	native.play.mockRejectedValueOnce(
		new DOMException('Interrupted', 'AbortError')
	);
	await player.play();
	expect(player.state.value).toBe('paused');
	expect(onError).not.toHaveBeenCalled();
	dispose();
});
it('reports a typed playback failure once and allows retry', async () => {
	const { player, native, onError, dispose } = await setup();
	native.play.mockRejectedValueOnce(
		new DOMException('Blocked', 'NotAllowedError')
	);
	await player.play();
	expect(player.state.value).toBe('error');
	expect(onError.mock.calls[0][0].code).toBe('playback-failed');
	player.onAudioError();
	expect(onError).toHaveBeenCalledTimes(1);
	await player.play();
	expect(native.load).toHaveBeenCalled();
	expect(player.error.value).toBeUndefined();
	dispose();
});
