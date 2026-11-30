<script setup lang="ts">
	defineOptions({ name: 'VoiceRecorderStatesExample' });
	import { ref } from 'vue';
	import { GVoiceRecorder, GSwitch } from '@/components';
	const disabled = ref(true);
</script>

<template>
	<div class="docs-component-detail__stack">
		<g-switch
			v-model="disabled"
			label="Disable recording" />
		<g-voice-recorder
			:disabled="disabled"
			label="Start a voice note"
			stop-label="Finish voice note"
			cancel-label="Discard take"
			style="--g-voice-recorder-size: 56px" />
		<p class="docs-component-detail__note">
			Disabling the control during capture discards the take. The button
			diameter is customised with a CSS variable.
		</p>
	</div>
</template>
