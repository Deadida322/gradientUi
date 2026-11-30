<script setup lang="ts">
	defineOptions({ name: 'VoiceRecorderWaveformExample' });
	import { computed, ref, shallowRef } from 'vue';
	import GVoiceWaveform from '@/components/shared/GVoiceWaveform.vue';
	import {
		GVoiceMessage,
		GVoiceRecorder,
		type VoiceRecording
	} from '@/components';

	const recording = shallowRef<VoiceRecording>();
	const previewSamples = [
		0.12, 0.24, 0.5, 0.85, 0.62, 0.3, 0.18, 0.34, 0.71, 0.95, 0.72, 0.38,
		0.2, 0.14, 0.42, 0.75, 0.88, 0.53, 0.27, 0.12
	];
	const bars = ref(24);
	const barWidth = ref(3);
	const height = ref(36);
	const waveformStyle = computed(() => ({
		'--g-voice-waveform-bar-width': `${barWidth.value}px`,
		'--g-voice-waveform-height': `${height.value}px`
	}));
</script>

<template>
	<div class="docs-component-detail__stack">
		<p class="docs-component-detail__note">
			Adjust the waveform preview using the controls below. Record a short
			clip to compare it with the live and seekable playback tracks. The
			preview uses the internal GVoiceWaveform component and sample
			amplitudes.
		</p>
		<label>
			Preview and live bars per 240 px {{ bars }}
			<input
				v-model.number="bars"
				type="range"
				min="8"
				max="40" />
		</label>
		<label>
			Bar width {{ barWidth }} px
			<input
				v-model.number="barWidth"
				type="range"
				min="1"
				max="4" />
		</label>
		<label>
			Track height {{ height }} px
			<input
				v-model.number="height"
				type="range"
				min="20"
				max="56" />
		</label>
		<g-voice-waveform
			:samples="previewSamples"
			:bar-count="bars"
			:progress="0.4"
			:style="waveformStyle" />
		<g-voice-recorder
			:waveform-bars="bars"
			:style="waveformStyle"
			@record="recording = $event" />
		<g-voice-message
			v-if="recording"
			:src="recording.blob"
			:duration="recording.duration"
			:waveform="recording.waveform"
			:style="waveformStyle" />
	</div>
</template>
