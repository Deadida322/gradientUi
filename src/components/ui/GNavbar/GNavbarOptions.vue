<script setup lang="ts">
	import { useNavbarInject } from './context';
	import GNavbarItem from './GNavbarItem.vue';
	import GNavbarMenu from './GNavbarMenu.vue';
	import GNavbarSubItem from './GNavbarSubItem.vue';
	import {
		makeNavbarOptionsProps,
		type GNavbarOption,
		type NavbarValue
	} from './types';

	const props = defineProps(makeNavbarOptionsProps());
	defineSlots<{ item?: (props: { option: GNavbarOption }) => unknown }>();
	const navbar = useNavbarInject();
	const valueOf = (option: GNavbarOption): NavbarValue | undefined =>
		option.value ??
		(typeof option.to === 'string' ? option.to : option.href);
	const activeValue = (option: GNavbarOption): NavbarValue | undefined => {
		const value = valueOf(option);
		if (navbar?.isSelected(value)) return value;
		for (const child of option.children ?? []) {
			const active = activeValue(child);
			if (active !== undefined) return active;
		}
		return undefined;
	};
</script>

<template>
	<template
		v-for="(option, index) in props.options"
		:key="index">
		<g-navbar-menu
			v-if="!props.nested && option.children?.length"
			:label="option.label"
			:to="option.to"
			:href="option.href"
			:target="option.target"
			:rel="option.rel"
			:value="activeValue(option) ?? valueOf(option)"
			:disabled="props.disabled || option.disabled"
			:prepend-icon="option.prependIcon"
			:close-on-select="option.closeOnSelect">
			<slot
				name="item"
				:option="option"
				>{{ option.label }}</slot
			>
			<template #dropdown>
				<ul class="g-navbar-options__list">
					<g-navbar-options
						:options="option.children"
						nested
						:disabled="props.disabled || option.disabled">
						<template #item="itemProps"
							><slot
								name="item"
								v-bind="itemProps"
								>{{ itemProps.option.label }}</slot
							></template
						>
					</g-navbar-options>
				</ul>
			</template>
		</g-navbar-menu>
		<li
			v-else-if="option.children?.length"
			class="g-navbar-options__group">
			<ul
				v-if="option.to || option.href"
				class="g-navbar-options__list">
				<g-navbar-options
					:options="[{ ...option, children: undefined }]"
					nested
					:disabled="props.disabled">
					<template #item="itemProps"
						><slot
							name="item"
							v-bind="itemProps"
							>{{ itemProps.option.label }}</slot
						></template
					>
				</g-navbar-options>
			</ul>
			<span
				v-else
				class="g-navbar-options__heading"
				><slot
					name="item"
					:option="option"
					>{{ option.label }}</slot
				></span
			>
			<ul
				class="g-navbar-options__list"
				:aria-label="option.label">
				<g-navbar-options
					:options="option.children"
					nested
					:disabled="props.disabled || option.disabled">
					<template #item="itemProps"
						><slot
							name="item"
							v-bind="itemProps"
							>{{ itemProps.option.label }}</slot
						></template
					>
				</g-navbar-options>
			</ul>
		</li>
		<component
			:is="props.nested ? GNavbarSubItem : GNavbarItem"
			v-else
			v-bind="option"
			:value="valueOf(option)"
			:disabled="props.disabled || option.disabled">
			<slot
				name="item"
				:option="option"
				>{{ option.label
				}}<small v-if="option.description">{{
					option.description
				}}</small></slot
			>
		</component>
	</template>
</template>

<style scoped lang="scss">
	.g-navbar-options {
		&__list {
			margin: 0;
			padding: var(--g-token-space-2);
			list-style: none;
		}

		&__heading {
			display: block;
			padding: var(--g-token-space-2) var(--g-token-space-3);
			font-weight: var(--g-token-font-weight-medium);
		}
	}
</style>
