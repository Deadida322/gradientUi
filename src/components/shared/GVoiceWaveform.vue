<script setup lang="ts">
	import {
		computed,
		onMounted,
		onUnmounted,
		ref,
		useId,
		type PropType
	} from 'vue';
	import { propsFactory } from '@/utils/propsFactory';
	import { resampleWaveform } from '@/use/audioWaveform';
	import {
		resolveVoiceWaveformBarCount,
		VOICE_WAVEFORM_WIDTH,
		VOICE_WAVEFORM_HEIGHT,
		toVoiceWaveformPath,
		toVoiceWaveformBars,
		DEFAULT_VOICE_WAVEFORM_BARS
	} from '@/use/voiceWaveform';
	const props = defineProps(
		propsFactory({
			samples: {
				type: Array as PropType<readonly number[]>,
				default: () => []
			},
			live: Boolean,
			barCount: { type: Number, default: DEFAULT_VOICE_WAVEFORM_BARS },
			totalSamples: { type: Number, default: 0 },
			progress: { type: Number, default: 0 }
		})()
	);
	const referenceWidth = 240;
	const track = ref<SVGSVGElement>();
	const trackWidth = ref(referenceWidth);
	let observer: ResizeObserver | undefined;
	onMounted(() => {
		const element = track.value;
		if (!element) return;
		const measure = () => {
			trackWidth.value = element.getBoundingClientRect().width;
		};
		measure();
		if (typeof ResizeObserver === 'undefined') return;
		observer = new ResizeObserver(measure);
		observer.observe(element);
	});
	onUnmounted(() => observer?.disconnect());
	const barCount = computed(() => {
		const density = resolveVoiceWaveformBarCount(props.barCount);
		return resolveVoiceWaveformBarCount(
			(density * trackWidth.value) / referenceWidth
		);
	});
	const step = computed(() => VOICE_WAVEFORM_WIDTH / barCount.value);
	const liveBars = computed(() =>
		toVoiceWaveformBars(props.samples.slice(-barCount.value), step.value)
	);
	const clipId = `voice-waveform-${useId()}`;
	const path = computed(() =>
		toVoiceWaveformPath(
			resampleWaveform(props.samples, barCount.value),
			step.value
		)
	);
	const playedWidth = computed(
		() => Math.max(0, Math.min(1, props.progress)) * VOICE_WAVEFORM_WIDTH
	);
</script>
<template>
	<svg
		ref="track"
		class="g-voice-waveform"
		:viewBox="`0 0 ${VOICE_WAVEFORM_WIDTH} ${VOICE_WAVEFORM_HEIGHT}`"
		preserveAspectRatio="none"
		:style="{ '--g-voice-waveform-step': `${step}px` }"
		aria-hidden="true"
		focusable="false">
		<path
			v-if="props.live"
			class="g-voice-waveform__baseline"
			:d="`M0,${VOICE_WAVEFORM_HEIGHT / 2}H${VOICE_WAVEFORM_WIDTH}`"
			vector-effect="non-scaling-stroke" />
		<g
			v-if="props.live"
			:class="{
				'g-voice-waveform__scroll-a':
					props.totalSamples > barCount &&
					props.totalSamples % 2 === 0,
				'g-voice-waveform__scroll-b':
					props.totalSamples > barCount &&
					props.totalSamples % 2 !== 0
			}">
			<line
				v-for="(bar, index) in liveBars"
				:key="props.totalSamples - liveBars.length + index"
				class="g-voice-waveform__bar"
				vector-effect="non-scaling-stroke"
				:x1="bar.x"
				:x2="bar.x"
				:y1="bar.top"
				:y2="bar.bottom" />
		</g>
		<template v-if="!props.live">
			<defs>
				<clipPath :id="clipId">
					<rect
						:width="playedWidth"
						:height="VOICE_WAVEFORM_HEIGHT" />
				</clipPath>
			</defs>
			<path
				class="g-voice-waveform__unplayed"
				vector-effect="non-scaling-stroke"
				:d="path" />
			<path
				class="g-voice-waveform__played"
				vector-effect="non-scaling-stroke"
				:d="path"
				:clip-path="`url(#${clipId})`" />
		</template>
	</svg>
</template>
<style scoped lang="scss">
	@keyframes voice-wave-enter {
		from {
			transform: scaleY(0.2);
			opacity: 0;
		}

		to {
			transform: scaleY(1);
			opacity: 1;
		}
	}

	@keyframes voice-wave-scroll-a {
		from {
			transform: translateX(var(--g-voice-waveform-step));
		}

		to {
			transform: translateX(0);
		}
	}

	@keyframes voice-wave-scroll-b {
		from {
			transform: translateX(var(--g-voice-waveform-step));
		}

		to {
			transform: translateX(0);
		}
	}

	.g-voice-waveform {
		display: block;

		width: 100%;
		min-width: 0;
		height: var(
			--g-voice-waveform-height,
			var(--g-token-voice-track-height)
		);

		color: var(--g-token-voice-wave-color);

		fill: none;
		stroke: currentcolor;
		stroke-linecap: round;
		stroke-width: var(--g-voice-waveform-bar-width, 3px);

		&__baseline {
			opacity: 0.15;
			stroke-width: 2;
		}

		&__bar {
			transform-origin: center;
			transform-box: fill-box;
			animation: voice-wave-enter 100ms ease-out;
		}

		&__scroll-a {
			animation: voice-wave-scroll-a 80ms linear;
		}

		&__scroll-b {
			animation: voice-wave-scroll-b 80ms linear;
		}

		&__unplayed {
			opacity: 0.25;
			stroke: var(--g-token-voice-wave-muted-color);
		}

		&__played {
			stroke: var(--g-token-voice-wave-color);
		}

		@media (prefers-reduced-motion: reduce) {
			&__bar,
			&__scroll-a,
			&__scroll-b {
				animation: none;
			}
		}
	}
</style>
