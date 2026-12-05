<script setup lang="ts">
	defineOptions({ name: 'VoiceMessageSampleExample' });
	import { onMounted, ref } from 'vue';
	import { GVoiceMessage, GSwitch } from '@/components';
	const src = ref<Blob>();
	const disabled = ref(false);
	// A local generated tone demonstrates playback without microphone access.
	onMounted(() => {
		const rate = 16000,
			duration = 8,
			count = rate * duration;
		const buffer = new ArrayBuffer(44 + count * 2),
			view = new DataView(buffer);
		const text = (offset: number, value: string) =>
			[...value].forEach((letter, index) =>
				view.setUint8(offset + index, letter.charCodeAt(0))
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
			const time = index / rate;
			const envelope = Math.pow(Math.sin(time * Math.PI * 2), 2) * 0.3;
			const value = Math.sin(time * 2 * Math.PI * 220) * envelope;
			view.setInt16(44 + index * 2, value * 32767, true);
		}
		src.value = new Blob([buffer], { type: 'audio/wav' });
	});
	const atEnd = ref(false);
</script>

<template>
	<div class="docs-component-detail__stack">
		<g-switch
			v-model="atEnd"
			label="Controls at end (direction: end)" />
		<p class="docs-component-detail__note">
			Generated local tone sample, not a microphone recording. Only src is
			passed; the waveform is decoded automatically. Try pause/resume,
			drag the track or focus it and use the keyboard.
		</p>
		<g-switch
			v-model="disabled"
			label="Disable playback" />
		<g-voice-message
			v-if="src"
			:direction="atEnd ? 'end' : 'start'"
			:src="src"
			:disabled="disabled" />
	</div>
</template>
