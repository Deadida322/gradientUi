import type { FileComponentProps } from '@/use/file';
import { makeFileProps } from '@/use/file';
import { propsFactory } from '@/utils/propsFactory';

export const makeImageDropzoneProps = propsFactory({
	...makeFileProps({ accept: 'image/*' }),
	src: String
});

export type GImageDropzoneProps<Multiple extends boolean = boolean> =
	FileComponentProps<Multiple> & { src?: string };
export type {
	GFileEmits,
	GFileSlots,
	FileInputValue,
	FileRejection
} from '@/use/file';
