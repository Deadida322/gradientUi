import type { ExtractPropTypes, PropType } from 'vue';
import type { PXtype } from '@/types/CommonTypes';
import { makeColorProps } from '@/use/color';
import { propsFactory } from '@/utils/propsFactory';

export type GSkeletonVariant = 'standard' | 'morph';
export type GSkeletonShape = 'text' | 'rect' | 'circle';

export const makeSkeletonProps = propsFactory({
	...makeColorProps(),
	variant: {
		type: String as PropType<GSkeletonVariant>,
		default: 'standard'
	},
	shape: { type: String as PropType<GSkeletonShape>, default: 'text' },
	width: [Number, String] as PropType<PXtype>,
	height: [Number, String] as PropType<PXtype>,
	loading: { type: Boolean, default: true },
	animated: { type: Boolean, default: true },
	ariaLabel: { type: String, default: 'Loading...' }
});

export type GSkeletonProps = ExtractPropTypes<
	ReturnType<typeof makeSkeletonProps>
>;
export interface GSkeletonSlots {
	default?: () => unknown;
}
