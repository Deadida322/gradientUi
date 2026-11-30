<script setup lang="ts">
	defineOptions({ name: 'ModalMobileExample' });
	import { ref } from 'vue';
	import { GButton, GModal } from '@/components';

	const open = ref(false);
</script>

<template>
	<div class="docs-component-detail__stack">
		<p class="docs-component-detail__note">
			At widths up to 600px, the dialog becomes a bottom sheet. Swipe the
			handle down to dismiss, or activate it with Enter or Space to
			expand. Set mobile-sheet to false to keep the desktop layout.
		</p>
		<g-button
			label="Open responsive modal"
			@click="open = true" />
		<g-modal
			v-model="open"
			title="Workspace visibility"
			text="Review the access settings before publishing.">
			<p>Only people you invite can access this workspace.</p>
			<template #actions="{ close, dismiss }">
				<g-button
					label="Save"
					variant="gradient"
					@click="close" />
				<g-button
					label="Cancel"
					variant="text"
					@click="dismiss" />
			</template>
		</g-modal>
	</div>
</template>
