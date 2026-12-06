<script setup lang="ts">
import { computed, onBeforeUnmount, ref, type CSSProperties } from 'vue'

import { useCardTilt } from '@/composables/useCardTilt'

import CrystalCardArtwork from './CrystalCardArtwork.vue'
import EnergyFlowCanvas from './EnergyFlowCanvas.vue'
import type { CardScheme } from './cardEffectSchemes'

const props = defineProps<{ scheme: CardScheme }>()

const stage = ref<HTMLElement | null>(null)
const tilt = useCardTilt(stage)

const variant = computed(() => props.scheme.variant)
const isTilted = computed(() =>
  ['parallax', 'sheen', 'holo', 'laser', 'sweep', 'burst', 'ultimate'].includes(variant.value),
)
const isInteractive = computed(() => variant.value === 'flip' || variant.value === 'burst')
const animatedArt = computed(() => variant.value === 'sway' || variant.value === 'flow')

const rootStyle = computed<CSSProperties>(() => ({ '--h': String(props.scheme.hue) }))

const flipped = ref(false)
const bursting = ref(false)
let burstTimer: ReturnType<typeof setTimeout> | undefined

function onMove(event: PointerEvent) {
  if (isTilted.value) tilt.onMove(event)
}

function onLeave() {
  if (isTilted.value) tilt.onLeave()
}

function onActivate() {
  if (variant.value === 'flip') flipped.value = !flipped.value
  if (variant.value === 'burst') {
    bursting.value = true
    if (burstTimer) clearTimeout(burstTimer)
    burstTimer = setTimeout(() => {
      bursting.value = false
    }, 1200)
  }
}

onBeforeUnmount(() => {
  if (burstTimer) clearTimeout(burstTimer)
})

const tiers = [
  { id: 'n', label: '普通 N' },
  { id: 'r', label: '闪卡 R' },
  { id: 'ssr', label: '全息 SSR' },
] as const

const particles = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
</script>

<template>
  <!-- C3：同一套资产的三档材质对比 -->
  <div v-if="variant === 'rarity'" class="rarity" :style="rootStyle">
    <div v-for="tier in tiers" :key="tier.id" class="rarity-item">
      <div class="mini-card" :class="`tier-${tier.id}`">
        <div class="mini-bg" />
        <div class="mini-halo" />
        <CrystalCardArtwork />
        <div class="mini-foil" />
        <div class="mini-frame" />
      </div>
      <span class="mini-label">{{ tier.label }}</span>
    </div>
  </div>

  <div
    v-else
    ref="stage"
    class="card-shell"
    :class="[
      `variant-${variant}`,
      { 'is-interactive': isInteractive, 'is-flipped': flipped, 'is-bursting': bursting },
    ]"
    :style="rootStyle"
    :role="isInteractive ? 'button' : undefined"
    :tabindex="isInteractive ? 0 : undefined"
    :aria-label="isInteractive ? `点击体验：${scheme.name}` : undefined"
    @pointermove="onMove"
    @pointerleave="onLeave"
    @click="onActivate"
    @keydown.enter.prevent="onActivate"
    @keydown.space.prevent="onActivate"
  >
    <div class="card-body">
      <div class="face front">
        <div class="layer bg" />
        <div class="layer halo" />
        <div class="layer art">
          <CrystalCardArtwork :animate="animatedArt" />
        </div>
        <div v-if="variant === 'flow'" class="layer flow">
          <EnergyFlowCanvas :hue="scheme.hue" />
        </div>
        <div class="layer foil" />
        <div class="layer shine" />
        <div class="layer sweep" />
        <div class="layer frame" />
        <div class="layer copy">
          <span class="copy-rarity">SSR · 光</span>
          <span class="copy-name">星陨 · 玄晶</span>
          <span class="copy-stats">ATK 128 · HP 96</span>
        </div>
      </div>

      <div class="face back">
        <span class="back-mark">星陨</span>
      </div>

      <template v-if="variant === 'burst'">
        <div class="burst-rings" />
        <div class="burst-particles">
          <span v-for="i in particles" :key="i" :style="{ '--i': i }" />
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* ---------- 3D 舞台 ---------- */
.card-shell {
  position: relative;
  width: 100%;
  aspect-ratio: 7 / 9;
  perspective: 1000px;
  -webkit-tap-highlight-color: transparent;
}

.card-shell.is-interactive {
  cursor: pointer;
}

.card-shell:focus-visible {
  outline: 2px solid hsl(var(--h) 90% 65%);
  outline-offset: 4px;
  border-radius: 18px;
}

.card-body {
  position: relative;
  height: 100%;
  transform-style: preserve-3d;
  transform: rotateX(calc(var(--rx, 0) * 1deg)) rotateY(calc(var(--ry, 0) * 1deg));
  will-change: transform;
}

.face {
  position: absolute;
  inset: 0;
  border-radius: 18px;
  transform-style: preserve-3d;
}

.face.front {
  backface-visibility: hidden;
}

.face.back {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid hsl(var(--h) 70% 70% / 0.35);
  transform: rotateY(180deg);
  backface-visibility: hidden;
  background:
    radial-gradient(circle at 50% 38%, hsl(var(--h) 80% 32% / 0.7), transparent 62%),
    repeating-linear-gradient(
      45deg,
      hsl(222 45% 10%) 0 9px,
      hsl(222 45% 13%) 9px 18px
    );
}

.back-mark {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.35em;
  color: hsl(var(--h) 82% 80% / 0.85);
}

.layer {
  position: absolute;
  inset: 0;
  border-radius: 18px;
  transform: translateZ(var(--depth, 0px));
}

/* ---------- 卡面各层 ---------- */
.bg {
  background:
    radial-gradient(120% 90% at 50% 0%, hsl(var(--h) 85% 40% / 0.55), transparent 56%),
    linear-gradient(168deg, hsl(var(--h) 42% 13%), hsl(222 46% 6%) 52%, hsl(var(--h) 36% 10%));
  box-shadow:
    inset 0 0 0 1px hsl(var(--h) 70% 82% / 0.22),
    inset 0 -70px 90px -50px hsl(var(--h) 90% 10% / 0.95);
}

.bg::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background:
    repeating-linear-gradient(115deg, rgb(255 255 255 / 0.04) 0 1px, transparent 1px 26px),
    radial-gradient(80% 46% at 50% 108%, rgb(0 0 0 / 0.6), transparent 72%);
  mix-blend-mode: overlay;
}

.halo {
  --depth: 4px;
  background: radial-gradient(circle at 50% 40%, hsl(var(--h) 100% 70% / 0.38), transparent 46%);
  filter: blur(10px);
}

.art {
  --depth: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.flow {
  --depth: 26px;
  overflow: hidden;
}

/* ---------- 镀闪材质 ---------- */
.foil {
  --depth: 8px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.35s ease;
}

.variant-holo .foil,
.variant-ultimate .foil,
.tier-ssr .mini-foil {
  opacity: 0.5;
  background: conic-gradient(
    from calc(var(--ry, 0) * 3deg + 20deg) at calc(var(--mx, 50) * 1%) calc(var(--my, 50) * 1%),
    #ff5f7e,
    #ffd166,
    #7cf3b0,
    #59c6ff,
    #b18cff,
    #ff5f7e
  );
  mix-blend-mode: screen;
  filter: blur(1.5px) saturate(1.25);
  animation: holo-drift 7s linear infinite;
}

.variant-laser .foil,
.tier-r .mini-foil {
  opacity: 0.55;
  background:
    repeating-linear-gradient(115deg, rgb(255 255 255 / 0.55) 0 1.5px, transparent 1.5px 9px),
    linear-gradient(155deg, hsl(var(--h) 90% 60% / 0.35), hsl(var(--h) 60% 18% / 0.65));
  background-size:
    140px 140px,
    100% 100%;
  mix-blend-mode: screen;
  animation: laser-slide 4.5s linear infinite;
}

.shine {
  --depth: 12px;
  opacity: 0;
  pointer-events: none;
  background: radial-gradient(
    circle at calc(var(--mx, 50) * 1%) calc(var(--my, 50) * 1%),
    rgb(255 255 255 / 0.6),
    rgb(255 255 255 / 0.16) 26%,
    transparent 52%
  );
  mix-blend-mode: soft-light;
}

.variant-parallax .shine,
.variant-sheen .shine,
.variant-holo .shine,
.variant-laser .shine,
.variant-sweep .shine,
.variant-burst .shine,
.variant-ultimate .shine {
  opacity: 0.85;
}

/* ---------- 扫光 ---------- */
.sweep {
  --depth: 10px;
  overflow: hidden;
  pointer-events: none;
}

.variant-sweep .sweep::after,
.variant-ultimate .sweep::after {
  content: '';
  position: absolute;
  top: -25%;
  left: -70%;
  width: 45%;
  height: 150%;
  transform: rotate(16deg);
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.45), transparent);
  mix-blend-mode: screen;
  animation: sweep-move 4.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

/* ---------- 边框与文字层 ---------- */
.frame {
  --depth: 6px;
  border: 1px solid hsl(var(--h) 75% 82% / 0.4);
  box-shadow:
    inset 0 0 0 5px hsl(var(--h) 70% 70% / 0.1),
    inset 0 0 0 1px hsl(var(--h) 90% 92% / 0.12);
  pointer-events: none;
}

.copy {
  --depth: 14px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 2px;
  padding: 0 16px 18px;
  pointer-events: none;
  background: linear-gradient(to top, rgb(9 12 22 / 0.92), rgb(9 12 22 / 0.55) 32%, transparent 58%);
}

.copy-rarity {
  font-size: 10px;
  letter-spacing: 0.18em;
  color: hsl(var(--h) 90% 80%);
}

.copy-name {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #fff;
}

.copy-stats {
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: rgb(255 255 255 / 0.62);
}

/* ---------- A3：翻面 ---------- */
.variant-flip .card-body {
  transform: rotateY(0deg);
  transition: transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.variant-flip.is-flipped .card-body {
  transform: rotateY(180deg);
}

/* ---------- B1：呼吸浮动 ---------- */
.variant-breathe .card-body {
  animation: breathe-float 5.4s ease-in-out infinite;
}

.variant-breathe .halo,
.variant-sway .halo,
.variant-flow .halo,
.variant-ultimate .halo {
  animation: halo-breathe 4.2s ease-in-out infinite;
}

/* ---------- B2：分层律动 ---------- */
.variant-sway .card-body {
  animation: sway-float 6.4s ease-in-out infinite;
}

/* ---------- D2：抽卡爆发 ---------- */
.variant-burst.is-bursting .card-body {
  animation: burst-pop 1.1s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.burst-rings,
.burst-particles {
  position: absolute;
  inset: 0;
  border-radius: 18px;
  pointer-events: none;
  transform: translateZ(30px);
}

.burst-rings {
  inset: -35%;
  opacity: 0;
  background: conic-gradient(
    from 0deg,
    transparent 0 9deg,
    hsl(var(--h) 100% 74% / 0.4) 9deg 13deg,
    transparent 13deg 30deg
  );
}

.is-bursting .burst-rings {
  animation: burst-rays 0.9s ease-out;
}

.burst-particles span {
  position: absolute;
  top: 46%;
  left: 50%;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  opacity: 0;
  background: radial-gradient(circle, #fff, hsl(var(--h) 100% 68%) 42%, transparent 72%);
}

.is-bursting .burst-particles span {
  animation: burst-particle 1s ease-out forwards;
  animation-delay: calc(var(--i) * 9ms);
}

/* ---------- D3：入场归位 ---------- */
.variant-enter .card-body {
  animation: enter-card 5s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
}

/* ---------- C3：稀有度三档 ---------- */
.rarity {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.rarity-item {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  min-width: 0;
}

.mini-card {
  position: relative;
  width: 100%;
  aspect-ratio: 7 / 9;
  overflow: hidden;
  border-radius: 10px;
}

.mini-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(120% 90% at 50% 0%, hsl(var(--h) 85% 42% / 0.5), transparent 58%),
    linear-gradient(168deg, hsl(var(--h) 42% 13%), hsl(222 46% 6%) 60%, hsl(var(--h) 36% 10%));
}

.mini-halo {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 40%, hsl(var(--h) 100% 70% / 0.4), transparent 50%);
  filter: blur(8px);
}

.mini-foil {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
}

.tier-ssr .mini-foil {
  animation-duration: 6s;
}

.mini-frame {
  position: absolute;
  inset: 0;
  border: 1px solid hsl(var(--h) 75% 82% / 0.4);
  border-radius: 10px;
}

.mini-label {
  font-size: 10px;
  letter-spacing: 0.06em;
  color: rgb(255 255 255 / 0.7);
}

/* ---------- 关键帧 ---------- */
@keyframes holo-drift {
  to {
    filter: blur(1.5px) saturate(1.25) hue-rotate(40deg);
  }
}

@keyframes laser-slide {
  to {
    background-position:
      140px 0,
      0 0;
  }
}

@keyframes sweep-move {
  0%,
  58% {
    transform: rotate(16deg) translateX(0);
  }
  100% {
    transform: rotate(16deg) translateX(430%);
  }
}

@keyframes breathe-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(0, -7px, 0) scale(1.008);
  }
}

@keyframes sway-float {
  0%,
  100% {
    transform: rotate(-0.7deg) translateY(0);
  }
  50% {
    transform: rotate(0.7deg) translateY(-5px);
  }
}

@keyframes halo-breathe {
  0%,
  100% {
    opacity: 0.7;
  }
  50% {
    opacity: 1;
  }
}

@keyframes burst-pop {
  0% {
    transform: scale(1);
  }
  16% {
    transform: scale(1.08);
  }
  100% {
    transform: scale(1);
  }
}

@keyframes burst-rays {
  0% {
    opacity: 0;
    transform: scale(0.65) translateZ(30px) rotate(0deg);
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: scale(1.2) translateZ(30px) rotate(20deg);
  }
}

@keyframes burst-particle {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(calc(var(--i) * 30deg)) translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(calc(var(--i) * 30deg)) translateY(-130px) scale(0.4);
  }
}

@keyframes enter-card {
  0% {
    opacity: 0;
    transform: scale(0.56) translateY(26px) rotateY(-22deg);
    filter: blur(10px);
  }
  22% {
    opacity: 1;
    filter: blur(0);
  }
  45% {
    transform: scale(1) translateY(0) rotateY(0);
  }
  86% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: scale(0.94) translateY(-6px);
    filter: blur(4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .card-body,
  .halo,
  .foil,
  .sweep::after,
  .burst-rings,
  .burst-particles span,
  .mini-foil {
    animation: none !important;
    transition: none !important;
  }
}
</style>
