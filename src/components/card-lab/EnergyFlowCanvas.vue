<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

/** 卡面上的能量流：2D canvas 逐帧绘制，悬停才启动，离开即停帧。 */
const props = defineProps<{ hue: number }>()

const canvasEl = ref<HTMLCanvasElement | null>(null)

interface Particle {
  t: number
  speed: number
  lane: number
  size: number
}

const particles: Particle[] = []
let frame = 0
let ctx: CanvasRenderingContext2D | null = null
let width = 0
let height = 0
let elapsed = 0

function init() {
  const el = canvasEl.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  width = rect.width
  height = rect.height
  el.width = Math.round(width * dpr)
  el.height = Math.round(height * dpr)

  ctx = el.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  if (particles.length === 0) {
    for (let i = 0; i < 44; i += 1) {
      particles.push({
        t: Math.random(),
        speed: 0.0014 + Math.random() * 0.0026,
        lane: Math.random() * Math.PI * 2,
        size: 0.9 + Math.random() * 2.1,
      })
    }
  }
}

function draw() {
  if (!ctx) return
  elapsed += 1 / 60
  ctx.clearRect(0, 0, width, height)
  ctx.globalCompositeOperation = 'lighter'

  // 三条流动的曲线，给粒子一条「轨道」的感觉。
  for (let k = 0; k < 3; k += 1) {
    const phase = k * 1.9
    ctx.beginPath()
    for (let x = 0; x <= width; x += 6) {
      const p = x / width
      const y = height * 0.54 + Math.sin(p * Math.PI * 2 + phase + elapsed * 0.9) * height * 0.15
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = `hsla(${props.hue} 95% 72% / 0.16)`
    ctx.lineWidth = 1.1
    ctx.stroke()
  }

  // 沿轨道流动的粒子。
  for (const particle of particles) {
    particle.t += particle.speed
    if (particle.t > 1) particle.t -= 1

    const x = particle.t * width
    const y =
      height * 0.5 +
      Math.sin(particle.t * Math.PI * 3 + particle.lane) * height * 0.2 +
      Math.cos(particle.lane) * height * 0.05
    const fade = Math.sin(particle.t * Math.PI)

    ctx.beginPath()
    ctx.fillStyle = `hsla(${props.hue + 18} 100% 82% / ${0.12 + fade * 0.72})`
    ctx.shadowBlur = 10
    ctx.shadowColor = `hsla(${props.hue} 100% 70% / 0.9)`
    ctx.arc(x, y, particle.size, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.shadowBlur = 0
  frame = requestAnimationFrame(draw)
}

function start() {
  if (frame) return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  if (reduce) return
  if (!ctx) init()
  if (!ctx) return
  elapsed = 0
  frame = requestAnimationFrame(draw)
}

function stop() {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
}

onBeforeUnmount(stop)
</script>

<template>
  <div class="flow-wrap" @pointerenter="start" @pointerleave="stop">
    <canvas ref="canvasEl" class="flow-canvas" aria-hidden="true" />
  </div>
</template>

<style scoped>
.flow-wrap {
  position: absolute;
  inset: 0;
}

.flow-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
