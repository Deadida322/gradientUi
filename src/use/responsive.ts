import { computed, type PropType } from 'vue';
import { propsFactory } from '@/utils/propsFactory';
import {
	defaultBreakpoints,
	useBreakpoints,
	type BreakpointName
} from './breakpoints';

export type ResponsiveProps<T> = Partial<Record<BreakpointName, Partial<T>>>;

export const makeResponsiveProps = <T extends object>() =>
	propsFactory({
		responsive: Object as PropType<ResponsiveProps<T>>
	})();

// Keeps property access reactive for existing composables that accept plain props.
export const useResponsiveComponentProps = <
	T extends object,
	K extends keyof T
>(
	props: T & { responsive?: ResponsiveProps<Pick<T, K>> },
	keys: readonly K[]
): Readonly<T> => {
	const resolved = useResponsiveProps(props, keys);
	return new Proxy({} as T, {
		get: (_, key) =>
			keys.includes(key as K)
				? resolved.value[key as K]
				: Reflect.get(props, key),
		has: (_, key) => key in props,
		ownKeys: () => Reflect.ownKeys(props),
		getOwnPropertyDescriptor: (_, key) =>
			key in props ? { enumerable: true, configurable: true } : undefined,
		set: () => false
	});
};

export const useResponsiveProps = <T extends object, K extends keyof T>(
	props: T & { responsive?: ResponsiveProps<Pick<T, K>> },
	keys: readonly K[]
) => {
	const { width } = useBreakpoints();
	return computed(() => {
		const resolved = Object.fromEntries(
			keys.map((key) => [key, props[key]])
		) as Pick<T, K>;
		const values = props.responsive;
		for (const name of Object.keys(
			defaultBreakpoints
		) as BreakpointName[]) {
			if (width.value >= defaultBreakpoints[name]) {
				const override = values?.[name];
				for (const key of keys) {
					if (override?.[key] !== undefined)
						resolved[key] = override[key];
				}
			}
		}
		return resolved;
	});
};
