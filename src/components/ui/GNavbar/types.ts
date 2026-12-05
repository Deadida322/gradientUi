import { makeRouterLinkProps } from '@/use/routerLink';
import type { MdiIcon } from '@/types/CommonTypes';
import {
	makeNavigationProps,
	makeNavigationItemProps
} from '@/use/navigation/props';
import type { GNavigationValue } from '@/use/navigation/types';
import { propsFactory } from '@/utils/propsFactory';
import type { ExtractPropTypes, ExtractPublicPropTypes, PropType } from 'vue';

export type NavbarValue = GNavigationValue;

export interface GNavbarOption extends GNavbarSubItemOptions {
	children?: readonly GNavbarOption[];
	closeOnSelect?: boolean;
	description?: string;
}

export type NavbarDensity = 'comfortable' | 'compact' | 'prominent';

export interface GNavbarSlotProps<T = NavbarValue> {
	modelValue: T | undefined;
	select: (value: T) => void;
}

export interface GNavbarSlots<T = NavbarValue> {
	default?: (props: GNavbarSlotProps<T>) => unknown;
	item?: (props: { option: GNavbarOption }) => unknown;
	prepend?: (props: GNavbarSlotProps<T>) => unknown;
	append?: (props: GNavbarSlotProps<T>) => unknown;
}

export interface GNavbarItemSlotProps<T = NavbarValue> {
	selected: boolean;
	disabled: boolean;
	value: T | undefined;
	modelValue: T | undefined;
	isSelected: (value: T | undefined) => boolean;
	select: (value: T | undefined, event?: Event) => void;
	closeDropdown: () => void;
}

export interface GNavbarItemSlots<T = NavbarValue> {
	default?: (props: GNavbarItemSlotProps<T>) => unknown;
	prepend?: (props: GNavbarItemSlotProps<T>) => unknown;
	append?: (props: GNavbarItemSlotProps<T>) => unknown;
}

export interface GNavbarMenuSlots<T = NavbarValue> extends GNavbarItemSlots<T> {
	dropdown?: (props: GNavbarItemSlotProps<T>) => unknown;
}

export type GNavbarEmits<T = NavbarValue> = {
	'update:modelValue': [value: T | undefined];
	select: [value: T | undefined, event?: Event];
};

export const makeNavbarProps = propsFactory({
	...makeNavigationProps(),
	options: {
		type: Array as PropType<readonly GNavbarOption[]>,
		default: () => []
	},
	menuOptions: Object as PropType<GNavbarMenuOptions>,

	hideOnScroll: Boolean,
	density: {
		type: String as PropType<NavbarDensity>,
		default: 'comfortable'
	},
	elevated: Boolean,
	ariaLabel: String
});

export const makeNavbarItemProps = propsFactory({
	...makeNavigationItemProps(),
	...makeRouterLinkProps(),
	href: String,
	target: String,
	rel: String,
	prependIcon: String as PropType<MdiIcon>,
	appendIcon: String as PropType<MdiIcon>,
	openedIcon: {
		type: String as PropType<MdiIcon>,
		default: 'chevron-down'
	},
	closedIcon: {
		type: String as PropType<MdiIcon>,
		default: 'chevron-down'
	},
	exact: Boolean
});

export const makeNavbarMenuProps = propsFactory({
	...makeNavbarItemProps(),
	options: {
		type: Array as PropType<readonly GNavbarSubItemOptions[]>,
		default: () => []
	},
	menuOptions: Object as PropType<GNavbarMenuOptions>,

	closeOnSelect: {
		type: Boolean,
		default: true
	}
});

export interface GNavbarMenuOptions {
	width?: number | string;
}

export const makeNavbarSubItemProps = propsFactory({
	...makeNavigationItemProps(),
	...makeRouterLinkProps(),
	href: String,
	target: String,
	rel: String,
	prependIcon: String as PropType<MdiIcon>,
	appendIcon: String as PropType<MdiIcon>
});

export type GNavbarProps = ExtractPropTypes<ReturnType<typeof makeNavbarProps>>;
export type GNavbarItemProps = ExtractPropTypes<
	ReturnType<typeof makeNavbarItemProps>
>;
export type GNavbarMenuProps = ExtractPropTypes<
	ReturnType<typeof makeNavbarMenuProps>
>;
export type GNavbarSubItemProps = ExtractPropTypes<
	ReturnType<typeof makeNavbarSubItemProps>
>;

export type GNavbarSubItemOptions = ExtractPublicPropTypes<
	ReturnType<typeof makeNavbarSubItemProps>
>;

export const makeNavbarOptionsProps = propsFactory({
	options: {
		type: Array as PropType<readonly GNavbarOption[]>,
		default: () => []
	},
	nested: Boolean,
	disabled: Boolean
});
