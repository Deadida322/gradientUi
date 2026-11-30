import { computed, ref, watch } from 'vue';
import type { BottomSheetOptions } from './types';
export type { BottomSheetOptions } from './types';

export const useBottomSheet = (options: BottomSheetOptions) => {
	const sheetHeight = ref<number>();
	const dragging = ref(false);
	const dragOffset = ref(0);
	let pointerId: number | undefined;
	let startTime = 0;
	let startY = 0;
	let startHeight = 0;
	let moved = false;
	
	const resetSheet = () => {
		sheetHeight.value = undefined;
		dragOffset.value = 0;
		pointerId = undefined;
		dragging.value = false;
	};

	watch(() => options.open(), resetSheet);

	const startDrag = (event: PointerEvent) => {
		if (!event.isPrimary || event.button !== 0) return;
		const handle = event.currentTarget as HTMLElement;
		startY = event.clientY;
		startTime = event.timeStamp;
		startHeight = handle.parentElement?.getBoundingClientRect().height ?? 0;
		pointerId = event.pointerId;
		moved = false;
		dragging.value = true;
		handle.setPointerCapture(event.pointerId);
	};
	const moveDrag = (event: PointerEvent) => {
		if (!dragging.value || event.pointerId !== pointerId) return;
		event.preventDefault();
		const delta = event.clientY - startY;
		if (Math.abs(delta) > 4) moved = true;
		// Resist upward movement without resizing the scroll viewport.
		dragOffset.value = delta < 0 ? -Math.sqrt(-delta) * 3 : delta;
	};
	const cancelDrag = () => {
		dragging.value = false;
		dragOffset.value = 0;
		pointerId = undefined;
	};
	const endDrag = (event: PointerEvent, dismiss: () => void) => {
		if (!dragging.value || event.pointerId !== pointerId) return;
		const delta = event.clientY - startY;
		const velocity = delta / Math.max(1, event.timeStamp - startTime);
		const shouldClose =
			options.dismissible() &&
			(delta > startHeight * 0.25 || (delta > 30 && velocity > 0.5));
		cancelDrag();
		if (shouldClose) dismiss();
	};
	const toggleSheet = (event: MouseEvent) => {
		if (moved && event.detail !== 0) {
			moved = false;
			return;
		}
		const handle = event.currentTarget as HTMLElement;
		const viewport = handle.ownerDocument.defaultView?.innerHeight ?? 0;
		sheetHeight.value = sheetHeight.value ? undefined : viewport * 0.9;
	};

	const sheetStyle = computed(() => ({
		'--g-bottom-sheet-offset': `${dragOffset.value}px`,
		'--g-bottom-sheet-height': sheetHeight.value
			? `${sheetHeight.value}px`
			: undefined
	}));
	return {
		sheetHeight,
		dragging,
		sheetStyle,
		resetSheet,
		startDrag,
		moveDrag,
		endDrag,
		cancelDrag,
		toggleSheet
	};
};
