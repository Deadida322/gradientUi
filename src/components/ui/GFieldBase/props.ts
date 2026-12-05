import type { GGradienStates } from '../GGradient/types';
import type { MdiIcon } from '@/types/CommonTypes';
import type { Sizes } from '@/types/CommonTypes';
import { makeColorProps } from '@/use/color';
import { makeFieldFrameProps, makeFieldVariantProps } from '@/use/form/props';
import { makeGlassProps } from '@/use/glass';
import { propsFactory } from '@/utils/propsFactory';
import type { PropType } from 'vue';
import { makeResponsiveProps } from '@/use/responsive';

export const makeFieldBaseProps = propsFactory({
	...makeResponsiveProps<{ size: Sizes }>(),
	...makeColorProps(),
	...makeFieldVariantProps(),
	...makeGlassProps(),
	...makeFieldFrameProps(),
	id: {
		type: String,
		required: true
	},
	label: String,
	state: String as PropType<GGradienStates>,
	disabled: Boolean,
	clearable: Boolean,
	focused: Boolean,
	size: {
		type: String as PropType<Sizes>,
		default: 'm'
	},
	message: String,
	hideMessage: Boolean,
	prependIcon: String as PropType<MdiIcon>,
	appendIcon: String as PropType<MdiIcon>
});

export const makeFieldShellProps = propsFactory({
	...makeFieldBaseProps(),
	hasValue: Boolean,
	multiline: Boolean
});
