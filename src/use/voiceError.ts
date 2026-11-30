import {
	VoiceError,
	type VoiceErrorCode,
	type VoiceErrorMessages
} from '../types/voice';
const messages: Record<VoiceErrorCode, string> = {
	'permission-denied':
		'Microphone access was denied. Allow access in your browser and try again.',
	'device-unavailable':
		'The microphone is unavailable. Check your device and try again.',
	unsupported:
		'Audio recording requires a supported browser and HTTPS or localhost.',
	'recording-failed': 'Audio recording failed. Please try again.',
	'playback-failed':
		'Unable to play this voice message. Check the audio source and try again.'
};
export const toVoiceError = (
	cause: unknown,
	fallback: VoiceErrorCode
): VoiceError => {
	if (cause instanceof VoiceError) return cause;
	const name =
		fallback === 'recording-failed' && cause instanceof Error
			? cause.name
			: '';
	const code =
		name === 'NotAllowedError' || name === 'SecurityError'
			? 'permission-denied'
			: [
						'NotFoundError',
						'NotReadableError',
						'OverconstrainedError'
				  ].includes(name)
				? 'device-unavailable'
				: fallback;
	return new VoiceError(code, messages[code], { cause });
};
export const voiceErrorText = (
	error: VoiceError,
	overrides?: VoiceErrorMessages
) => overrides?.[error.code] ?? error.message;
