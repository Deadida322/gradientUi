<script setup lang="ts">
	defineOptions({ name: 'SkeletonMorphExample' });
	import { GSkeleton } from '@/components';
</script>

<template>
	<div class="skeleton-morph-example">
		<g-skeleton
			variant="morph"
			shape="rect"
			:height="180" />
		<g-skeleton
			variant="morph"
			shape="circle"
			:width="72"
			color="cyan" />
		<g-skeleton
			variant="morph"
			width="80%"
			:height="24" />
		<g-skeleton
			variant="morph"
			width="60%"
			:height="24" />
		<g-skeleton
			variant="morph"
			shape="rect"
			:height="100"
			:animated="false"
			color="cyan"
			aria-label="Static placeholder" />
	</div>
</template>

<style scoped lang="scss">
	.skeleton-morph-example {
		display: grid;
		gap: var(--g-token-space-4);
		width: 100%;
		max-width: 32rem;
	}
</style>
