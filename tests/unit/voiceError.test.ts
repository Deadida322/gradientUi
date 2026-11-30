import { expect, it } from 'vitest';
import { VoiceError } from '../../src/types/voice';
import { toVoiceError, voiceErrorText } from '../../src/use/voiceError';
it('classifies capture failures and preserves the native cause', () => {
	for (const [name, code] of [
		['NotAllowedError', 'permission-denied'],
		['NotFoundError', 'device-unavailable'],
		['NotReadableError', 'device-unavailable']
	]) {
		const cause = new DOMException('Browser message', name);
		const error = toVoiceError(cause, 'recording-failed');
		expect(error).toBeInstanceOf(Error);
		expect(error.code).toBe(code);
		expect(error.cause).toBe(cause);
	}
});
it('preserves explicit unsupported errors and localizes by stable code', () => {
	const error = new VoiceError('unsupported', 'Fallback');
	expect(toVoiceError(error, 'recording-failed')).toBe(error);
	expect(voiceErrorText(error, { unsupported: 'Localized message' })).toBe(
		'Localized message'
	);
	expect(voiceErrorText(error, {})).toBe('Fallback');
});
it('keeps playback policy failures separate from microphone permission failures', () => {
	expect(
		toVoiceError(
			new DOMException('Autoplay blocked', 'NotAllowedError'),
			'playback-failed'
		).code
	).toBe('playback-failed');
});
