import { expect, it } from 'vitest';
import {
	createRecordingWaveform,
	formatVoiceTime,
	resampleWaveform
} from '../../src/use/audioWaveform';

it('keeps the full take rather than just the recent live track', () => {
	const history = createRecordingWaveform();
	for (let index = 0; index < 1000; index++) history.append(0.5, 16);
	expect(history.finish()).toHaveLength(200);
	expect(history.finish().every((value) => value === 0.5)).toBe(true);
});
it('coarsens long takes without losing early peaks or growing unbounded', () => {
	const history = createRecordingWaveform();
	history.append(1, 80);
	for (let index = 0; index < 30000; index++) history.append(0.1, 80);
	const values = history.finish();
	expect(values.length).toBeLessThanOrEqual(4096);
	expect(values[0]).toBe(1);
});
it('resamples peaks, normalizes invalid values and does not invent missing data', () => {
	expect(resampleWaveform([0, 1, 0, 0], 2)).toEqual([1, 0]);
	expect(resampleWaveform([], 3)).toEqual([0, 0, 0]);
	expect(resampleWaveform([-1, NaN, 5], 3)).toEqual([0, 0, 1]);
});
it('formats finite playback times', () => {
	expect(formatVoiceTime(65.9)).toBe('1:05');
	expect(formatVoiceTime(Infinity)).toBe('0:00');
	expect(formatVoiceTime(-1)).toBe('0:00');
});
