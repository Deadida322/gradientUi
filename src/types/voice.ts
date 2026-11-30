export type VoiceErrorCode =
	| 'permission-denied'
	| 'device-unavailable'
	| 'unsupported'
	| 'recording-failed'
	| 'playback-failed';
export type VoiceErrorMessages = Partial<Record<VoiceErrorCode, string>>;
export type VoicePlaybackState =
	| 'loading'
	| 'ready'
	| 'playing'
	| 'paused'
	| 'ended'
	| 'error';
export class VoiceError extends Error {
	constructor(
		public readonly code: VoiceErrorCode,
		message: string,
		options?: ErrorOptions
	) {
		super(message, options);
		this.name = 'VoiceError';
	}
}
