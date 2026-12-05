<script setup lang="ts">
	import { computed, nextTick, ref, useModel, watch } from 'vue';
	import GVoiceRecorder from '../GVoiceRecorder/GVoiceRecorder.vue';
	import GVoiceMessage from '../GVoiceMessage/GVoiceMessage.vue';
	import GButton from '../GButton/GButton.vue';
	import GIcon from '../GIcon/GIcon.vue';
	import GVoiceActivity from '@/components/shared/GVoiceActivity.vue';
	import type { VoiceRecording } from '@/use/voiceRecorder';
	import type { VoiceError } from '@/types/voice';
	import { makeVoiceComposerProps } from './types';
	const props = defineProps(makeVoiceComposerProps());
	const emit = defineEmits<{
		'update:modelValue': [recording: VoiceRecording | null];
		record: [recording: VoiceRecording];
		send: [recording: VoiceRecording];
		delete: [];
		cancel: [];
		error: [error: VoiceError];
	}>();
	const root = ref<HTMLDivElement>();
	const draft = useModel(props, 'modelValue');
	const recorder = ref<InstanceType<typeof GVoiceRecorder>>();
	const player = ref<InstanceType<typeof GVoiceMessage>>();
	const disabled = computed(() => props.disabled || props.sending);
	const onRecord = async (recording: VoiceRecording) => {
		draft.value = recording;
		emit('record', recording);
		await nextTick();
		player.value?.focus();
	};
	const remove = () => {
		if (disabled.value) return;
		draft.value = null;
		emit('delete');
	};
	const send = () => {
		if (!draft.value || disabled.value) return;
		player.value?.pause();
		emit('send', draft.value);
	};
	watch(draft, async (next, previous) => {
		if (next || !previous) return;
		const active = document.activeElement;
		const restoreFocus =
			active === document.body ||
			(active && root.value?.contains(active));
		await nextTick();
		if (restoreFocus && !disabled.value) recorder.value?.focus();
	});
	defineExpose({ clear: remove });
</script>
<template>
	<div
		ref="root"
		class="g-voice-composer"
		:class="{ 'g-voice-composer_end': props.direction === 'end' }">
		<div class="g-voice-composer__stage">
			<template v-if="draft">
				<g-voice-message
					ref="player"
					:direction="props.direction"
					class="g-voice-composer__message"
					:size="props.size"
					:src="draft.blob"
					:waveform="draft.waveform"
					:duration="draft.duration"
					:disabled="disabled"
					:play-label="props.playLabel"
					:pause-label="props.pauseLabel"
					:seek-label="props.seekLabel"
					:error-messages="props.errorMessages"
					@error="emit('error', $event)" />
				<g-button
					class="g-voice-composer__action"
					variant="text"
					:size="props.size"
					is-icon-button
					rounded
					icon-button="delete-outline"
					:gradient-icon="false"
					:disabled="disabled"
					:aria-label="props.deleteLabel"
					:title="props.deleteLabel"
					@click="remove" />
			</template>
			<g-voice-recorder
				v-else
				ref="recorder"
				:direction="props.direction"
				class="g-voice-composer__recorder"
				:size="props.size"
				:waveform-bars="props.waveformBars"
				:layout="props.recorderLayout ?? props.layout"
				:disabled="disabled"
				:max-duration="props.maxDuration"
				:label="props.label"
				:stop-label="props.stopLabel"
				:cancel-label="props.cancelLabel"
				:requesting-label="props.requestingLabel"
				:preparing-label="props.preparingLabel"
				:error-messages="props.errorMessages"
				@record="onRecord"
				@cancel="emit('cancel')"
				@error="emit('error', $event)" />
		</div>
		<g-button
			class="g-voice-composer__action"
			variant="tonal"
			:size="props.size"
			is-icon-button
			rounded
			:gradient-icon="false"
			:disabled="disabled || !draft"
			:aria-label="props.sendLabel"
			:title="props.sendLabel"
			:aria-busy="props.sending"
			@click="send">
			<g-voice-activity v-if="props.sending" /><g-icon
				v-else
				icon="send"
				:size="18" />
		</g-button>
	</div>
</template>
<style scoped lang="scss">
	.g-voice-composer {
		display: flex;
		gap: var(--g-token-voice-gap);
		align-items: flex-start;

		width: var(--g-voice-composer-width, var(--g-token-voice-width));
		max-width: 100%;

		&__stage {
			display: flex;
			flex: 1;
			gap: var(--g-token-voice-gap);
			align-items: flex-start;

			min-width: 0;
		}

		&__recorder,
		&__message {
			flex: 1;
			width: 100%;
			min-width: 0;
		}

		&_end,
		&_end &__stage {
			flex-direction: row-reverse;
		}
	}
</style>
