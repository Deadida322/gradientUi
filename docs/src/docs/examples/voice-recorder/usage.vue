<script setup lang="ts">
	defineOptions({ name: 'VoiceRecorderUsageExample' });
	import { ref } from 'vue';
	import {
		GVoiceRecorder,
		GVoiceMessage,
		GButton,
		type VoiceRecording
	} from '@/components';
	const recording = ref<VoiceRecording | null>(null);
	const recorded = (value: VoiceRecording) => {
		recording.value = value;
	};
	const clear = () => {
		recording.value = null;
	};
</script>

<template>
	<div class="docs-component-detail__stack">
		<p class="docs-component-detail__note">
			While recording, the SVG waveform builds from your microphone level.
			It scrolls once the recent 7.2 seconds fill the track; a new take
			starts with an empty track.
		</p>
		<g-voice-recorder @record="recorded" />
		<template v-if="recording">
			<g-voice-message
				:src="recording.blob"
				:duration="recording.duration"
				:waveform="recording.waveform" />
			<p class="docs-component-detail__note">
				{{ recording.duration.toFixed(1) }} seconds /
				{{ recording.mimeType }} / {{ recording.blob.size }} bytes
			</p>
			<g-button
				label="Clear recording"
				variant="text"
				@click="clear" />
		</template>
	</div>
</template>
