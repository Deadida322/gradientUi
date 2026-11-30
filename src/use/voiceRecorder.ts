import { onBeforeUnmount, ref } from 'vue';
import { VoiceError } from '../types/voice';
import { toVoiceError } from './voiceError';
import { createRecordingWaveform } from './audioWaveform';

export interface VoiceRecording {
	waveform?: readonly number[];
	blob: Blob;
	duration: number;
	mimeType: string;
}

export interface VoiceRecorderOptions {
	maxDuration: () => number;
	onRecord: (recording: VoiceRecording) => void;
	onError: (error: VoiceError) => void;
	onFrame: (level: number, deltaMs: number) => void;
}

export const useVoiceRecorder = (options: VoiceRecorderOptions) => {
	const state = ref<'idle' | 'requesting' | 'recording' | 'stopping'>('idle');
	const elapsed = ref(0);
	let stream: MediaStream | undefined;
	let context: AudioContext | undefined;
	let recorder: MediaRecorder | undefined;
	let frame = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let generation = 0;
	let disposed = false;
	let startedAt = 0;
	const release = () => {
		cancelAnimationFrame(frame);
		clearTimeout(timer);
		stream?.getTracks().forEach((track) => track.stop());
		stream = undefined;
		if (context) void context.close().catch(() => undefined);
		context = undefined;
	};
	const stop = () => {
		if (state.value !== 'recording') return;
		state.value = 'stopping';
		elapsed.value = (performance.now() - startedAt) / 1000;
		if (recorder && recorder.state !== 'inactive') recorder.stop();
		release();
	};
	const cancel = () => {
		generation++;
		if (recorder?.state === 'recording') recorder.stop();
		recorder = undefined;
		release();
		state.value = 'idle';
		elapsed.value = 0;
	};
	const start = async () => {
		if (state.value !== 'idle' || disposed) return;
		const session = ++generation;
		state.value = 'requesting';
		elapsed.value = 0;
		try {
			if (
				typeof navigator === 'undefined' ||
				!navigator.mediaDevices?.getUserMedia ||
				typeof MediaRecorder === 'undefined' ||
				typeof AudioContext === 'undefined'
			) {
				throw new VoiceError(
					'unsupported',
					'Audio recording requires a supported browser and HTTPS or localhost.'
				);
			}
			context = new AudioContext();
			await context.resume();
			if (session !== generation) return;
			const acquired = await navigator.mediaDevices.getUserMedia({
				audio: true
			});
			if (session !== generation || disposed) {
				acquired.getTracks().forEach((track) => track.stop());
				return;
			}
			stream = acquired;
			const analyser = context!.createAnalyser();
			analyser.fftSize = 1024;
			context!.createMediaStreamSource(stream).connect(analyser);
			const samples = new Float32Array(analyser.fftSize);
			const mimeType = [
				'audio/webm;codecs=opus',
				'audio/mp4',
				'audio/webm',
				'audio/ogg;codecs=opus'
			].find((mime) => MediaRecorder.isTypeSupported(mime));
			const active = new MediaRecorder(
				stream,
				mimeType ? { mimeType } : undefined
			);
			recorder = active;
			const chunks: Blob[] = [];
			const waveform = createRecordingWaveform();
			let failed = false;
			const started = performance.now();
			startedAt = started;
			let previous = started;
			active.ondataavailable = ({ data }) => {
				if (data.size) chunks.push(data);
			};
			active.onstop = () => {
				if (session !== generation || disposed) return;
				const duration = elapsed.value;
				release();
				state.value = 'idle';
				recorder = undefined;
				if (!failed)
					options.onRecord({
						blob: new Blob(chunks, { type: active.mimeType }),
						duration,
						mimeType: active.mimeType,
						waveform: waveform.finish()
					});
			};
			active.onerror = () => {
				if (session !== generation || disposed) return;
				failed = true;
				options.onError(toVoiceError(undefined, 'recording-failed'));
				stop();
			};
			active.start();
			state.value = 'recording';
			const tick = (now: number) => {
				if (state.value !== 'recording' || session !== generation)
					return;
				analyser.getFloatTimeDomainData(samples);
				const rms = Math.sqrt(
					samples.reduce((sum, value) => sum + value * value, 0) /
						samples.length
				);
				elapsed.value = (now - started) / 1000;
				const level = Math.min(1, Math.max(0, (rms - 0.005) * 8));
				waveform.append(level, now - previous);
				options.onFrame(level, now - previous);
				previous = now;
				frame = requestAnimationFrame(tick);
			};
			frame = requestAnimationFrame(tick);
			const limit = options.maxDuration();
			if (Number.isFinite(limit) && limit > 0)
				timer = setTimeout(stop, limit * 1000);
			stream.getTracks().forEach((track) =>
				track.addEventListener(
					'ended',
					() => {
						if (session === generation) stop();
					},
					{ once: true }
				)
			);
		} catch (cause) {
			if (session !== generation || disposed) return;
			release();
			state.value = 'idle';
			options.onError(toVoiceError(cause, 'recording-failed'));
		}
	};
	onBeforeUnmount(() => {
		disposed = true;
		cancel();
	});
	return { state, elapsed, start, stop, cancel };
};
