import { expect, it } from 'vitest';
import {
	useVoiceWaveform,
	toVoiceWaveformPath
} from '../../src/use/voiceWaveform';

it('accumulates the peak across frames instead of following only the latest frame', () => {
	const waveform = useVoiceWaveform();
	waveform.append(0.9, 40);
	expect(waveform.samples.value).toEqual([]);
	waveform.append(0.1, 40);
	expect(waveform.samples.value).toEqual([0.9]);
});
it('keeps bounded history and clears pending peaks when a new take starts', () => {
	const waveform = useVoiceWaveform();
	for (let index = 0; index < 200; index++) waveform.append(index / 200, 80);
	expect(waveform.samples.value).toHaveLength(120);
	expect(waveform.samples.value[0]).toBe(80 / 200);
	waveform.append(1, 40);
	waveform.reset();
	waveform.append(0.2, 80);
	expect(waveform.samples.value).toEqual([0.2]);
});
it('ignores invalid frames and renders silence as a visible center line', () => {
	const waveform = useVoiceWaveform();
	waveform.append(NaN, 80);
	waveform.append(1, -1);
	expect(waveform.samples.value).toEqual([]);
	waveform.append(0, 80);
	expect(toVoiceWaveformPath(waveform.samples.value, 20)).toBe('M10,17V19');
	waveform.append(5, 80);
	expect(waveform.samples.value[1]).toBe(1);
	expect(toVoiceWaveformPath(waveform.samples.value, 20)).not.toMatch(
		/NaN|Infinity/
	);
});
