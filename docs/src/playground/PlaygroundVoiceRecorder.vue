<script setup lang="ts">
	import { ref } from 'vue';
	import {
		GVoiceRecorder,
		GVoiceMessage,
		type VoiceRecording
	} from '@/components';
	const recording = ref<VoiceRecording | null>(null);
	const recorded = (value: VoiceRecording) => {
		recording.value = value;
	};
</script>

<template>
	<section class="voice-recorder-demo">
		<h3>Voice message</h3>
		<p>
			Tap to record, speak to animate the blobs, then tap again to finish.
			Audio stays in your browser. Recording is limited to 60 seconds.
		</p>
		<g-voice-recorder @record="recorded" />
		<g-voice-message
			v-if="recording"
			:src="recording.blob"
			:duration="recording.duration"
			:waveform="recording.waveform" />
	</section>
</template>

<style scoped lang="scss">
	.voice-recorder-demo {
		display: grid;
		gap: var(--g-token-space-4);
		justify-items: start;

		audio {
			max-width: 100%;
		}
	}
</style>
