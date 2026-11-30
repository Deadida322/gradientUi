<script setup lang="ts">
	defineOptions({ name: 'VoiceRecorderLimitExample' });
	import { ref } from 'vue';
	import { GVoiceRecorder, type VoiceRecording } from '@/components';
	const result = ref('');
	const recorded = ({ duration }: VoiceRecording) => {
		result.value = `Completed: ${duration.toFixed(1)} seconds`;
	};
</script>

<template>
	<div class="docs-component-detail__stack">
		<p class="docs-component-detail__note">
			This recording stops automatically after five seconds. You can stop
			or cancel earlier.
		</p>
		<g-voice-recorder
			:max-duration="5"
			@record="recorded"
			@cancel="result = 'Recording discarded'" />
		<p role="status">{{ result }}</p>
	</div>
</template>
