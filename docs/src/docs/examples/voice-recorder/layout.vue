<script setup lang="ts">
	defineOptions({ name: 'VoiceRecorderLayoutExample' });
	import { reactive } from 'vue';
	import { GSwitch, GVoiceRecorder } from '@/components';

	const layout = reactive({
		waveform: true,
		duration: true,
		cancelButton: false,
		halos: true
	});
</script>

<template>
	<div class="docs-component-detail__stack">
		<g-switch
			v-model="layout.waveform"
			label="Show waveform" />
		<g-switch
			v-model="layout.duration"
			label="Show timer" />
		<g-switch
			v-model="layout.cancelButton"
			label="Show cancel button" />
		<g-switch
			v-model="layout.halos"
			label="Show circles while recording" />
		<g-voice-recorder :layout="layout" />
	</div>
</template>
