import type { MdiIcon, Sizes } from '@/types/CommonTypes';
import type { RippleBindingValue } from '@/directives';
import { makeActionSurfaceProps } from '@/use/actionSurface';
import { makeGradientProps } from '@/use/gradient';
import type { GColor } from '@/use/color';
import { makePLAProps } from '@/use/PLA';
import { makeTagNameProps } from '@/use/tagName';
import { propsFactory } from '@/utils/propsFactory';
import type { GGradienStates } from '../GGradient/types';
import type { GGradientSurfaceFill } from '@/use/gradientSurface';
import type { PropType } from 'vue';
import type { GlassProps } from '@/use/glass';
import { makeResponsiveProps, type ResponsiveProps } from '@/use/responsive';
import type { GradientMorphInput, GradientMorphOptions } from '@/theme';
import { makeRouterLinkProps, type RouterTo } from '@/use/routerLink';

export interface GButtonProps extends GlassProps {
	morph?: boolean;
	morphOptions?: GradientMorphOptions;
	morphInput?: Partial<GradientMorphInput>;
	responsive?: ResponsiveProps<GButtonResponsiveProps>;

	variant?: GButtonVariants;
	active?: boolean;
	rounded?: boolean;
	stretch?: boolean;
	color?: GColor;
	iconButton?: MdiIcon;
	prepend?: MdiIcon;
	append?: MdiIcon;
	label?: string;
	tag?: string;
	href?: string;
	to?: RouterTo;
	target?: string;
	rel?: string;
	disabled?: boolean;
	size?: Sizes;
	state?: GGradienStates;
	activeColor?: GColor;
	activeState?: GGradienStates;
	activeVariant?: GButtonVariants;
	isIconButton?: boolean;
	gradientIcon?: boolean;
	ripple?: RippleBindingValue;
	surfaceFill?: GGradientSurfaceFill;
}

export interface GButtonResponsiveProps {
	size: Sizes;
	stretch: boolean;
}

export type GButtonVariants =
	| 'gradient'
	| 'tonal'
	| 'text'
	| 'outlined'
	| 'glass'
	| 'default';

export const makeButtonProps = propsFactory({
	...makeActionSurfaceProps(),
	...makePLAProps(),
	...makeGradientProps(),
	...makeTagNameProps(),
	...makeRouterLinkProps(),
	stretch: Boolean as PropType<boolean>,
	...makeResponsiveProps<GButtonResponsiveProps>(),
	isIconButton: Boolean as PropType<boolean>,
	gradientIcon: { type: Boolean, default: true },
	iconButton: String as PropType<MdiIcon>,
	ripple: {
		type: [Boolean, String, Object] as PropType<RippleBindingValue>,
		default: true
	}
});
