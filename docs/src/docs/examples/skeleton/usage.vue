<script setup lang="ts">
	defineOptions({ name: 'SkeletonUsageExample' });
	import { ref } from 'vue';
	import { GSkeleton, GSwitch } from '@/components';
	const loading = ref(true);
</script>

<template>
	<div class="skeleton-example">
		<g-switch
			v-model="loading"
			label="Loading" />
		<g-skeleton
			:loading="loading"
			shape="circle"
			:width="48"
			><span>Avatar loaded</span></g-skeleton
		>
		<g-skeleton
			:loading="loading"
			width="70%"
			><strong>Content is ready</strong></g-skeleton
		>
		<g-skeleton
			:loading="loading"
			width="90%"
			><p>The placeholder is replaced by the content.</p></g-skeleton
		>
		<g-skeleton
			:loading="loading"
			shape="rect"
			:height="140"
			><p>Preview loaded</p></g-skeleton
		>
	</div>
</template>

<style scoped lang="scss">
	.skeleton-example {
		display: grid;
		gap: var(--g-token-space-4);
		width: 100%;
		max-width: 32rem;
	}
</style>
