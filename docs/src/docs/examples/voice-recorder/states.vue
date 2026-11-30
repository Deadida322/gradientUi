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
			size="xl" />
		<p class="docs-component-detail__note">
			Disabling the control during capture discards the take. The button
			diameter is set with the size prop.
		</p>
	</div>
</template>
