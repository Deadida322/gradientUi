import { audioBufferWaveform } from './audioWaveform';
export interface AudioWaveformData {
	waveform: readonly number[];
	duration: number;
}
interface Entry {
	promise: Promise<AudioWaveformData>;
	controller: AbortController;
	users: number;
	complete: boolean;
	expires: number;
}
const aborted = () =>
	new DOMException('Waveform request cancelled.', 'AbortError');
const decode = async (
	source: string | Blob,
	signal: AbortSignal
): Promise<AudioWaveformData> => {
	let encoded: ArrayBuffer;
	if (typeof source === 'string') {
		const response = await fetch(source, { signal });
		if (!response.ok)
			throw new Error(
				`Unable to load waveform audio (${response.status}).`
			);
		encoded = await response.arrayBuffer();
	} else encoded = await source.arrayBuffer();
	if (signal.aborted) throw aborted();
	// Offline decoding needs neither playback permission nor an audio output device.
	const context = new OfflineAudioContext(1, 1, 44100);
	const buffer = await context.decodeAudioData(encoded);
	if (signal.aborted) throw aborted();
	return { waveform: audioBufferWaveform(buffer), duration: buffer.duration };
};
/** Cache only small derived data, never encoded audio or decoded PCM buffers. */
export const createAudioWaveformLoader = (capacity = 32) => {
	const urls = new Map<string, Entry>();
	const blobs = new WeakMap<Blob, Entry>();
	const queue: Array<() => void> = [];
	let active = 0;
	const schedule = (source: string | Blob, signal: AbortSignal) =>
		new Promise<AudioWaveformData>((resolve, reject) => {
			const cancel = () => {
				const index = queue.indexOf(start);
				if (index >= 0) {
					queue.splice(index, 1);
					reject(aborted());
				}
			};
			const start = () => {
				signal.removeEventListener('abort', cancel);
				if (signal.aborted) {
					reject(aborted());
					return;
				}
				active++;
				void decode(source, signal)
					.then(resolve, reject)
					.finally(() => {
						active--;
						queue.shift()?.();
					});
			};
			signal.addEventListener('abort', cancel, { once: true });
			if (active < 2) start();
			else queue.push(start);
		});
	const trim = () => {
		for (const [key, entry] of urls) {
			if (urls.size <= capacity) break;
			if (entry.complete) urls.delete(key);
		}
	};
	return (source: string | Blob) => {
		// Both cache kinds share Entry values; keep key narrowing explicit.
		const get = () =>
			typeof source === 'string' ? urls.get(source) : blobs.get(source);
		const set = (entry: Entry) => {
			if (typeof source === 'string') {
				urls.delete(source);
				urls.set(source, entry);
			} else blobs.set(source, entry);
		};
		const remove = (entry: Entry) => {
			if (get() !== entry) return;
			if (typeof source === 'string') urls.delete(source);
			else blobs.delete(source);
		};
		let entry = get();
		if (entry?.complete && entry.expires <= Date.now()) {
			remove(entry);
			entry = undefined;
		}
		if (!entry) {
			const controller = new AbortController();
			const created: Entry = {
				controller,
				users: 0,
				complete: false,
				expires: 0,
				promise: schedule(source, controller.signal)
			};
			created.promise = created.promise.then(
				(result) => {
					created.complete = true;
					created.expires = Date.now() + 5 * 60_000;
					trim();
					return result;
				},
				(cause) => {
					remove(created);
					throw cause;
				}
			);
			entry = created;
		}
		set(entry);
		entry.users++;
		const current = entry;
		let released = false;
		return {
			promise: current.promise,
			release: () => {
				if (released) return;
				released = true;
				current.users--;
				if (!current.users && !current.complete) {
					remove(current);
					current.controller.abort();
				}
			}
		};
	};
};
export const acquireAudioWaveform = createAudioWaveformLoader();
