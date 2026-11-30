<script setup lang="ts">
	defineOptions({ name: 'VoiceRecorderMaterialExample' });
	import { ref } from 'vue';
	import { GButton, GGradientMaterial } from '@/components';
	import type { GradientMorphOptions } from '@/theme';
	const energy = ref(0);
	const morphOptions: GradientMorphOptions = {
		mode: 'reactive',
		blur: 12,
		contrast: 0,
		motion: { movement: 3, pulse: 0.2, attack: 60, release: 220 }
	};
</script>

<template>
	<div class="docs-component-detail__stack">
		<p class="docs-component-detail__note">
			Reactive morph belongs to the material, not the recorder. Both
			surfaces below use the same external signal. Replace the slider with
			microphone energy or motion sensor data.
		</p>
		<label
			>Energy {{ energy
			}}<input
				v-model.number="energy"
				type="range"
				min="0"
				max="1"
				step="0.01"
		/></label>
		<g-button
			label="Reactive material"
			variant="glass"
			:gradient-icon="false"
			:morph-options="morphOptions"
			:morph-input="{ energy }" />
		<g-gradient-material
			:morph-options="morphOptions"
			:morph-input="{ energy }"
			:padding="24">
			The same signal can drive a card, button or another material
			surface.
		</g-gradient-material>
	</div>
</template>
