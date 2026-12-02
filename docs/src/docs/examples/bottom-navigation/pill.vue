<script setup lang="ts">
	defineOptions({ name: 'BottomNavigationPillExample' });
	import { ref } from 'vue';
	import { GBottomNavigation, GBottomNavigationItem } from '@/components';
	const active = ref('chats');
</script>

<template>
	<div class="bottom-navigation-pill-example">
		<p>
			A detached glass capsule with morphing blobs. Use position="fixed"
			to float it above the viewport bottom.
		</p>
		<g-bottom-navigation
			v-model="active"
			pill
			variant="glass"
			gradient-recipe="materialAction"
			morph
			:morph-options="{
				preset: 'soft',
				blobCount: 4,
				scale: 1.6,
				blur: 28
			}"
			border-width="0"
			aria-label="Messenger sections">
			<g-bottom-navigation-item
				value="chats"
				icon="chat"
				label="Chats" />
			<g-bottom-navigation-item
				value="calls"
				icon="phone"
				label="Calls" />
			<g-bottom-navigation-item
				value="contacts"
				icon="account-multiple"
				label="Contacts" />
			<g-bottom-navigation-item
				value="settings"
				icon="cog"
				label="Settings" />
		</g-bottom-navigation>
	</div>
</template>

<style scoped lang="scss">
	.bottom-navigation-pill-example {
		display: flex;
		flex-direction: column;
		gap: calc(var(--g-token-space-4) * 2);

		width: 100%;
		padding-block-start: var(--g-token-space-4);
		border-radius: var(--g-token-radius-lg);

		background: var(--g-token-color-surface);

		p {
			padding-inline: var(--g-token-space-4);
		}
	}
</style>
