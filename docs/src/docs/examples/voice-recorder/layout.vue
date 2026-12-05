<script setup lang="ts">
	defineOptions({ name: 'VoiceRecorderLayoutExample' });
	import { reactive, ref } from 'vue';
	import { GSwitch, GVoiceRecorder } from '@/components';

	const layout = reactive({
		waveform: true,
		duration: true,
		cancelButton: false,
		halos: true
	});
	const atEnd = ref(false);
</script>

<template>
	<div class="docs-component-detail__stack">
		<g-switch
			v-model="atEnd"
			label="Controls at end (direction: end)" />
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
		<g-voice-recorder
			:direction="atEnd ? 'end' : 'start'"
			:layout="layout" />
	</div>
</template>
