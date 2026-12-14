<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import type { HoloCardConfig } from '@/config/holoCard'

import { createHoloCardScene, type HoloCardHandle, type HoloCardLevels } from './three/holoCardScene'

const props = withDefaults(defineProps<HoloCardConfig & { level?: number }>(), { level: 5 })
const emit = defineEmits<{ fallback: [] }>()

// 卡面布局与纹理取景共用同一个宽高比。
const CARD_RATIO = 63 / 88
const host = ref<HTMLButtonElement | null>(null)
const state = ref<'loading' | 'ready' | 'fallback'>('loading')
let handle: HoloCardHandle | null = null
let resizeObserver: ResizeObserver | null = null

function strength(fromLevel: number, value = 1) {
  return props.level >= fromLevel ? Math.min(1, Math.max(0, value)) : 0
}

const layers = computed<HoloCardLevels>(() => ({
  parallax: strength(2, props.strengths?.parallax),
  dynamic: strength(3, props.strengths?.dynamic),
  effects: strength(4, props.strengths?.effects),
  foil: strength(5, props.strengths?.foil),
}))

watch(layers, (next) => handle?.setLevels(next))

function disposeScene() {
  resizeObserver?.disconnect()
  handle?.dispose()
  handle = null
}

function showStaticCard() {
  disposeScene()
  state.value = 'fallback'
  emit('fallback')
}

onMounted(() => {
  if (!host.value) return
  try {
    handle = createHoloCardScene(host.value, {
      art: props.art,
      ratio: CARD_RATIO,
      onReady: () => {
        state.value = 'ready'
      },
      onError: showStaticCard,
    })
    handle.setLevels(layers.value)
  } catch (error) {
    console.warn('[holo-card] WebGL 初始化失败，显示静态卡面', error)
    showStaticCard()
    return
  }
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => handle?.resize())
    resizeObserver.observe(host.value)
  }
})

onBeforeUnmount(disposeScene)
</script>

<template>
  <button
    ref="host"
    type="button"
    class="holo-card"
    :class="{ 'is-live': state === 'ready' }"
    :style="{ aspectRatio: String(CARD_RATIO) }"
    :disabled="state === 'fallback'"
    :aria-label="state === 'fallback' ? name : `${name}，点击触发高光脉冲`"
    @click="handle?.pulse()"
  >
    <img class="holo-card__fallback" :src="art" alt="" draggable="false" />
    <span class="holo-card__panel">
      <span v-if="description" class="holo-card__desc">{{ description }}</span>
      <span class="holo-card__plate">
        <span>{{ plateLeft }}</span>
        <span class="holo-card__plate-name">{{ name }}</span>
        <span>{{ plateRight }}</span>
      </span>
    </span>
  </button>
</template>

<style scoped>
.holo-card {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: 16px;
  overflow: hidden;
  background: #0a0c14;
  box-shadow:
    0 30px 70px -30px rgba(80, 110, 255, 0.45),
    0 8px 24px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  user-select: none;
  touch-action: pan-y pinch-zoom;
  will-change: transform;
  text-align: left;
  container-type: inline-size;
}

.holo-card:disabled {
  cursor: default;
}

.holo-card:focus-visible {
  outline: 2px solid #518acb;
  outline-offset: 4px;
}

.holo-card :deep(canvas),
.holo-card__fallback {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.holo-card :deep(canvas) {
  opacity: 0;
}

.holo-card.is-live :deep(canvas) {
  opacity: 1;
}

.holo-card__fallback {
  object-fit: cover;
  object-position: 50% 38%;
}

/* 卡面正中留给原画，说明与铭牌仅在底部出现。 */
.holo-card__panel {
  position: absolute;
  inset: auto 0 0;
  z-index: 1;
  padding: 14% 7% 0;
  background: linear-gradient(
    to top,
    rgba(7, 9, 16, 0.94) 58%,
    rgba(7, 9, 16, 0.55) 82%,
    transparent
  );
  pointer-events: none;
}

.holo-card__desc {
  display: block;
  margin-bottom: 12px;
  font-size: clamp(12px, 3.3cqw, 14px);
  line-height: 1.7;
  color: #cdd4e4;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

.holo-card__plate {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 4px;
  padding: 9px 0 10px;
  border-top: 1px solid rgba(212, 182, 120, 0.35);
  font-size: clamp(8px, 2.3cqw, 10px);
  letter-spacing: 0.09em;
  color: #d9bd83;
}

.holo-card__plate > :last-child {
  text-align: right;
}

.holo-card__plate-name {
  font-size: clamp(11px, 3.2cqw, 14px);
  font-weight: 600;
  letter-spacing: 0.25em;
  text-align: center;
  color: #f1dfae;
}
</style>
