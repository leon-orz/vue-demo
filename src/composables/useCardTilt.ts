import { onBeforeUnmount, type Ref } from 'vue'

interface CardTiltOptions {
  /** 最大倾斜角度（度）。 */
  maxTilt?: number
  /** 每帧逼近目标值的比例，越小越跟手但越迟钝。 */
  easing?: number
}

/**
 * 指针驱动的卡牌倾斜：把角度与指针位置写进 CSS 变量，交给样式层消费。
 * 用 rAF 做阻尼插值，静止后自动停帧，避免十几张卡同时空转。
 */
export function useCardTilt(target: Ref<HTMLElement | null>, options: CardTiltOptions = {}) {
  const { maxTilt = 12, easing = 0.14 } = options

  let frame = 0
  let targetRx = 0
  let targetRy = 0
  let targetMx = 50
  let targetMy = 50
  let currentRx = 0
  let currentRy = 0
  let currentMx = 50
  let currentMy = 50
  let settled = true

  function write() {
    const el = target.value
    if (!el) return
    el.style.setProperty('--rx', currentRx.toFixed(3))
    el.style.setProperty('--ry', currentRy.toFixed(3))
    el.style.setProperty('--mx', currentMx.toFixed(2))
    el.style.setProperty('--my', currentMy.toFixed(2))
  }

  function tick() {
    currentRx += (targetRx - currentRx) * easing
    currentRy += (targetRy - currentRy) * easing
    currentMx += (targetMx - currentMx) * easing
    currentMy += (targetMy - currentMy) * easing
    write()

    const done =
      Math.abs(targetRx - currentRx) < 0.02 &&
      Math.abs(targetRy - currentRy) < 0.02 &&
      Math.abs(targetMx - currentMx) < 0.05 &&
      Math.abs(targetMy - currentMy) < 0.05

    if (done) {
      currentRx = targetRx
      currentRy = targetRy
      currentMx = targetMx
      currentMy = targetMy
      write()
      settled = true
      frame = 0
      return
    }
    frame = requestAnimationFrame(tick)
  }

  function start() {
    if (settled) {
      settled = false
      frame = requestAnimationFrame(tick)
    }
  }

  function onMove(event: PointerEvent) {
    const el = target.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    targetRy = (px - 0.5) * maxTilt * 2
    targetRx = (0.5 - py) * maxTilt * 2
    targetMx = px * 100
    targetMy = py * 100
    start()
  }

  function onLeave() {
    targetRx = 0
    targetRy = 0
    targetMx = 50
    targetMy = 50
    start()
  }

  onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
  })

  return { onMove, onLeave }
}
