<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { createCardScene, type CardSceneHandle } from './three/cardScene'

const host = ref<HTMLDivElement | null>(null)
const state = ref<'loading' | 'ready' | 'recording' | 'unsupported'>('loading')
const hintVisible = ref(true)

let handle: CardSceneHandle | null = null
let resizeObserver: ResizeObserver | null = null
let recorder: MediaRecorder | null = null
let stopTimer = 0

onMounted(() => {
  if (!host.value) return

  try {
    handle = createCardScene(host.value)
    state.value = 'ready'
  } catch (error) {
    console.error('[saiyan-card-demo] WebGL 初始化失败', error)
    state.value = 'unsupported'
    return
  }

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => handle?.resize())
    resizeObserver.observe(host.value)
  }
})

onBeforeUnmount(() => {
  window.clearTimeout(stopTimer)
  if (recorder && recorder.state !== 'inactive') recorder.stop()
  resizeObserver?.disconnect()
  handle?.dispose()
  handle = null
})

function onPointerMove(event: PointerEvent) {
  if (!host.value) return
  const rect = host.value.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return
  const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  const y = ((event.clientY - rect.top) / rect.height) * 2 - 1
  handle?.setPointer(x, y)
}

function onPointerLeave() {
  handle?.setPointer(0, 0)
}

function reveal() {
  hintVisible.value = false
  handle?.reveal()
}

function toggleRecording() {
  if (!handle) return

  if (recorder) {
    recorder.stop()
    return
  }

  const stream =
    typeof handle.canvas.captureStream === 'function' ? handle.canvas.captureStream(60) : null
  if (!stream || typeof MediaRecorder === 'undefined') {
    console.warn('[saiyan-card-demo] 当前浏览器不支持 canvas 录制')
    return
  }

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm'
  const chunks: BlobPart[] = []
  const nextRecorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 })

  nextRecorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data)
  }
  nextRecorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'saiyan-card-reveal.webm'
    anchor.click()
    URL.revokeObjectURL(url)
    recorder = null
    state.value = 'ready'
  }

  recorder = nextRecorder
  nextRecorder.start()
  state.value = 'recording'
  handle.reveal()
  stopTimer = window.setTimeout(() => {
    if (recorder === nextRecorder) nextRecorder.stop()
  }, 7000)
}
</script>

<template>
  <div
    class="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-[#06050d] shadow-[0_30px_80px_-40px_rgba(255,170,60,0.55)]"
  >
    <div
      ref="host"
      class="relative aspect-[5/6] w-full touch-none select-none"
      @pointermove="onPointerMove"
      @pointerleave="onPointerLeave"
    />

    <!-- 顶部标识 -->
    <div class="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-5">
      <p
        class="text-[10px] font-medium tracking-[0.32em] text-amber-200/70 uppercase"
      >
        Super Saiyan
      </p>
      <p class="text-[10px] tracking-[0.18em] text-amber-100/40 uppercase">Three.js · Real-time</p>
    </div>

    <!-- 底部操作 -->
    <div class="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-2 p-4 sm:p-5">
      <button class="btn btn-primary" type="button" @click="reveal">揭晓</button>
      <button class="btn btn-ghost" type="button" :disabled="state === 'unsupported'" @click="toggleRecording">
        {{ state === 'recording' ? '停止录制' : '录制揭晓' }}
      </button>
      <p v-if="hintVisible" class="text-[11px] text-amber-100/50">
        移动鼠标看框内纵深 · 点击「揭晓」看演出
      </p>
    </div>

    <!-- 降级 -->
    <div
      v-if="state === 'unsupported'"
      class="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0b0817]/90 px-6 text-center"
    >
      <p class="text-sm font-medium text-amber-100">当前环境不支持 WebGL</p>
      <p class="text-xs leading-5 text-amber-100/50">
        这张卡的立体效果依赖实时 3D 渲染。换一个支持 WebGL 的浏览器，或确认显卡加速已开启。
      </p>
    </div>

    <!-- 录制中点 -->
    <div
      v-if="state === 'recording'"
      class="pointer-events-none absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-red-500/90 px-2.5 py-1 text-[10px] font-medium text-white"
    >
      <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
      REC
    </div>
  </div>
</template>
