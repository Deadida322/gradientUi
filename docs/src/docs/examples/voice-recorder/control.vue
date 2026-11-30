<script setup lang="ts">
	defineOptions({ name: 'VoiceRecorderControlExample' });
	import { ref } from 'vue';
	import { GVoiceRecorder, GButton, type VoiceRecording } from '@/components';
	const recorder = ref<InstanceType<typeof GVoiceRecorder>>();
	const result = ref('');
	const recorded = ({ duration }: VoiceRecording) => {
		result.value = `Audio ready: ${duration.toFixed(1)} seconds`;
	};
</script>

<template>
	<div class="docs-component-detail__stack">
		<g-voice-recorder
			ref="recorder"
			@record="recorded"
			@error="result = $event.message" />
		<div class="docs-page__preview">
			<g-button
				label="Start"
				@click="recorder?.start()" />
			<g-button
				label="Finish"
				variant="tonal"
				@click="recorder?.stop()" />
			<g-button
				label="Discard"
				variant="text"
				@click="
					recorder?.cancel();
					result = 'Take discarded';
				" />
		</div>
		<p role="status">{{ result }}</p>
		<p class="docs-component-detail__note">
			Use exposed start(), stop() and cancel() methods from a component
			ref. Start must follow a user interaction. Cancelling does not emit
			record.
		</p>
	</div>
</template>
