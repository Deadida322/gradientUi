<script setup lang="ts">
	defineOptions({ name: 'NavbarUsageExample' });
	import { ref } from 'vue';
	import { GButton, GNavbar, GNavbarItem, GNavbarMenu } from '@/components';

	const active = ref('home');
</script>

<template>
	<div class="docs-component-detail__stack">
		<g-navbar
			v-model="active"
			aria-label="Example navigation">
			<template #prepend><strong>Gradient UI</strong></template>
			<g-navbar-item
				value="home"
				label="Home" />
			<g-navbar-menu
				label="Explore"
				:options="[
					{
						value: 'components',
						label: 'Components',
						prependIcon: 'view-grid',
						href: '#components'
					},
					{
						value: 'tokens',
						label: 'Design tokens',
						prependIcon: 'palette'
					},
					{ value: 'soon', label: 'Coming soon', disabled: true }
				]" />
			<template #append
				><g-button
					label="Sign in"
					size="s"
					variant="tonal"
			/></template>
		</g-navbar>
		<p class="docs-component-detail__value-line">
			Selected: <span>{{ active }}</span>
		</p>
	</div>
</template>
