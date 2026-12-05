<script setup lang="ts">
	import { ref } from 'vue';
	import {
		GVoiceComposer,
		GVoiceMessage,
		GSwitch,
		type VoiceRecording
	} from '@/components';
	defineOptions({ name: 'VoiceComposerUsageExample' });
	const draft = ref<VoiceRecording | null>(null);
	const messages = ref<VoiceRecording[]>([]);
	const disabled = ref(false);
	const sending = ref(false);
	const send = (recording: VoiceRecording) => {
		// Local demo: a real application uploads here and clears only after success.
		messages.value.push(recording);
		draft.value = null;
	};
	const atEnd = ref(false);
</script>
<template>
	<div class="docs-component-detail__stack">
		<g-switch
			v-model="atEnd"
			label="Controls at end (direction: end)" />
		<p class="docs-component-detail__note">
			Record, stop and review your draft. Send adds it to the local list
			below. Nothing is uploaded. Delete returns to recording.
		</p>
		<g-switch
			v-model="disabled"
			label="Disabled" />
		<g-switch
			v-model="sending"
			label="Simulate sending (locks the draft)" />
		<g-voice-composer
			v-model="draft"
			:direction="atEnd ? 'end' : 'start'"
			:disabled="disabled"
			:sending="sending"
			@send="send" />
		<g-voice-message
			v-for="(message, index) in messages"
			:key="index"
			:direction="atEnd ? 'end' : 'start'"
			:src="message.blob"
			:duration="message.duration"
			:waveform="message.waveform" />
	</div>
</template>
