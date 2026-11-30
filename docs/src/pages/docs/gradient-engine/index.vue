<script setup lang="ts">
	import { onMounted } from 'vue';
	import { useRoute } from 'vue-router';
	import { gradientEnginePages } from '@docs/data/gradientEngine';
	import DocsGradientEngine from '@docs/views/DocsGradientEngine.vue';

	definePageMeta({ layout: 'docs' });

	const route = useRoute();
	onMounted(() => {
		const page = gradientEnginePages
			.slice(1)
			.find(({ anchors }) =>
				anchors.some(({ href }) => href === route.hash)
			);
		if (page) {
			void navigateTo(
				{ path: page.to, query: route.query, hash: route.hash },
				{ replace: true }
			);
		}
	});
</script>

<template>
	<docs-gradient-engine />
</template>
