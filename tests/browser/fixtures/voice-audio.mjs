export const makeVoiceTestAudio = (seconds = 8) => {
	const rate = 16000,
		count = rate * seconds,
		buffer = new ArrayBuffer(44 + count * 2),
		view = new DataView(buffer);
	const text = (at, value) =>
		[...value].forEach((letter, index) =>
			view.setUint8(at + index, letter.charCodeAt(0))
		);
	text(0, 'RIFF');
	view.setUint32(4, 36 + count * 2, true);
	text(8, 'WAVE');
	text(12, 'fmt ');
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true);
	view.setUint16(22, 1, true);
	view.setUint32(24, rate, true);
	view.setUint32(28, rate * 2, true);
	view.setUint16(32, 2, true);
	view.setUint16(34, 16, true);
	text(36, 'data');
	view.setUint32(40, count * 2, true);
	for (let index = 0; index < count; index++) {
		const time = index / rate,
			envelope = Math.sin(time * Math.PI * 2) ** 2 * 0.3;
		view.setInt16(
			44 + index * 2,
			Math.sin(time * Math.PI * 440) * envelope * 32767,
			true
		);
	}
	return buffer;
};
