<script setup lang="ts">
	import GIcon from '@/components/ui/GIcon/GIcon.vue';
</script>
<template>
	<g-icon
		class="g-voice-activity"
		icon="loading"
		:size="18"
		aria-hidden="true" />
</template>
<style scoped lang="scss">
	@use '@/styles/mixins/voice' as voice;

	.g-voice-activity {
		@include voice.busy;
	}

	@keyframes g-voice-spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
