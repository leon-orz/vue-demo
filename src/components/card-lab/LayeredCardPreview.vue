<script setup lang="ts">
import { computed, ref } from 'vue'

import { useCardTilt } from '@/composables/useCardTilt'

/** 纯 CSS + SVG 的分层卡面：无 WebGL 依赖，任何浏览器都能显示。 */
const props = defineProps<{ ratio?: '63x88' | '59x86' }>()

const stage = ref<HTMLElement | null>(null)
const tilt = useCardTilt(stage, { maxTilt: 10 })

const aspectRatio = computed(() => (props.ratio === '59x86' ? '59 / 86' : '63 / 88'))
</script>

<template>
  <div
    ref="stage"
    class="card-stage"
    :style="{ aspectRatio }"
    @pointermove="tilt.onMove"
    @pointerleave="tilt.onLeave"
  >
    <div class="card-body">
      <!-- 背景光 -->
      <div class="layer bg">
        <svg viewBox="0 0 630 880" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="bgGlow" cx="50%" cy="64%" r="68%">
              <stop offset="0%" stop-color="#ff9a3c" stop-opacity="0.55" />
              <stop offset="45%" stop-color="#8a3a1c" stop-opacity="0.26" />
              <stop offset="100%" stop-color="#08060e" stop-opacity="0" />
            </radialGradient>
            <filter id="bgSoft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
          </defs>
          <rect width="630" height="880" fill="#08060e" />
          <ellipse cx="315" cy="620" rx="430" ry="360" fill="url(#bgGlow)" />
          <g fill="none" stroke="#ffb347">
            <circle cx="315" cy="480" r="250" stroke-dasharray="2 14" opacity="0.22" />
            <circle cx="315" cy="480" r="305" stroke-dasharray="1 20" opacity="0.14" />
          </g>
          <ellipse cx="315" cy="812" rx="300" ry="40" fill="#ff7a1a" opacity="0.22" filter="url(#bgSoft)" />
        </svg>
      </div>

      <!-- 气焰 -->
      <div class="layer aura">
        <svg viewBox="0 0 630 880" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="auraGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fff1a8" stop-opacity="0.9" />
              <stop offset="45%" stop-color="#ffb02e" stop-opacity="0.5" />
              <stop offset="100%" stop-color="#ff4d00" stop-opacity="0" />
            </linearGradient>
            <filter id="auraSoft" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="17" />
            </filter>
          </defs>
          <g filter="url(#auraSoft)" opacity="0.95">
            <path
              d="M315 812 C 205 726 186 588 248 424 C 284 502 300 466 315 392 C 330 466 346 502 382 424 C 444 588 425 726 315 812Z"
              fill="url(#auraGrad)"
            />
            <path
              d="M228 706 C 178 622 190 516 240 456 C 250 516 260 538 270 498 C 281 560 270 652 228 706Z"
              fill="url(#auraGrad)"
              opacity="0.7"
            />
            <path
              d="M402 706 C 452 622 440 516 390 456 C 380 516 370 538 360 498 C 349 560 360 652 402 706Z"
              fill="url(#auraGrad)"
              opacity="0.7"
            />
          </g>
        </svg>
      </div>

      <!-- 角色：剪影 + 金色轮廓辉光 -->
      <div class="layer character">
        <svg viewBox="0 0 630 880" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3a1609" />
              <stop offset="55%" stop-color="#22100a" />
              <stop offset="100%" stop-color="#120708" />
            </linearGradient>
            <linearGradient id="hairGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fff6c2" />
              <stop offset="45%" stop-color="#ffd23f" />
              <stop offset="100%" stop-color="#e88a12" />
            </linearGradient>
            <filter id="rimGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="9" flood-color="#ffb347" flood-opacity="0.85" />
            </filter>
            <filter id="hairGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="12" flood-color="#ffd166" flood-opacity="0.9" />
            </filter>
          </defs>

          <ellipse cx="315" cy="830" rx="190" ry="24" fill="#000" opacity="0.6" filter="url(#rimGlow)" />

          <!-- 能量环 -->
          <g fill="none" stroke="#ffd166" opacity="0.25">
            <ellipse cx="315" cy="520" rx="250" ry="66" stroke-dasharray="3 12" transform="rotate(-7 315 520)" />
            <ellipse cx="315" cy="640" rx="210" ry="52" stroke-dasharray="2 16" transform="rotate(6 315 640)" />
          </g>

          <!-- 身体 -->
          <g fill="url(#bodyGrad)" filter="url(#rimGlow)">
            <!-- 腿 -->
            <path d="M250 566 L306 566 L300 796 L206 796 Z" />
            <path d="M324 566 L380 566 L424 796 L330 796 Z" />
            <!-- 靴 -->
            <path d="M206 792 L300 792 L302 828 L194 828 Z" fill="#160e14" />
            <path d="M330 792 L424 792 L436 828 L328 828 Z" fill="#160e14" />
            <!-- 躯干 -->
            <path d="M252 322 L378 322 L394 432 L372 558 L258 558 L236 432 Z" />
            <!-- 肩 -->
            <circle cx="258" cy="342" r="30" />
            <circle cx="372" cy="342" r="30" />
            <!-- 手臂 -->
            <path d="M256 352 Q 208 444 206 522" stroke="url(#bodyGrad)" stroke-width="48" fill="none" stroke-linecap="round" />
            <path d="M374 352 Q 422 444 424 522" stroke="url(#bodyGrad)" stroke-width="48" fill="none" stroke-linecap="round" />
            <!-- 拳头 -->
            <circle cx="206" cy="540" r="30" />
            <circle cx="424" cy="540" r="30" />
            <!-- 颈 -->
            <rect x="300" y="286" width="30" height="30" />
            <!-- 头 -->
            <ellipse cx="315" cy="250" rx="47" ry="54" />
          </g>

          <!-- 道服细节 -->
          <g fill="none" stroke="#c95a1c" stroke-width="6" stroke-linecap="round" opacity="0.9">
            <path d="M286 322 L315 402" />
            <path d="M344 322 L315 402" />
          </g>
          <path d="M296 322 L315 374 L334 322 Z" fill="#1b3b8a" />
          <rect x="254" y="548" width="122" height="28" rx="8" fill="#1b3b8a" opacity="0.92" />
          <path d="M300 576 L330 576 L322 610 L308 610 Z" fill="#1b3b8a" opacity="0.8" />

          <!-- 金发 -->
          <g filter="url(#hairGlow)">
            <path
              d="M262 252 L250 198 L280 212 L272 154 L300 200 L298 130 L322 192 L328 124 L350 194 L362 144 L374 202 L394 176 L388 228 L406 218 L386 262 L352 246 L315 240 L282 246 Z"
              fill="url(#hairGrad)"
            />
            <path d="M298 232 L316 274 L336 234 L330 280 L298 270 Z" fill="url(#hairGrad)" />
          </g>

          <!-- 眼睛 -->
          <g fill="#fff6cf">
            <rect x="286" y="240" width="24" height="7" rx="3.5" transform="rotate(-9 298 243)" />
            <rect x="320" y="240" width="24" height="7" rx="3.5" transform="rotate(9 332 243)" />
          </g>
        </svg>
      </div>

      <!-- 前景特效 -->
      <div class="layer fx">
        <svg viewBox="0 0 630 880" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g class="bolts" stroke="#fff6cf" stroke-width="2.2" fill="none" opacity="0.85">
            <path class="bolt b1" d="M232 400 L256 452 L238 470 L268 528" />
            <path class="bolt b2" d="M398 382 L374 436 L394 452 L364 512" />
            <path class="bolt b3" d="M300 700 L282 744 L304 760 L288 806" />
          </g>
          <g class="sparks">
            <circle class="spark" cx="250" cy="430" r="3" />
            <circle class="spark" cx="382" cy="470" r="2.4" />
            <circle class="spark" cx="210" cy="600" r="2.8" />
            <circle class="spark" cx="418" cy="640" r="2.2" />
            <circle class="spark" cx="300" cy="368" r="2" />
            <circle class="spark" cx="336" cy="330" r="1.8" />
            <circle class="spark" cx="186" cy="500" r="2.6" />
            <circle class="spark" cx="440" cy="520" r="2.1" />
            <circle class="spark" cx="270" cy="760" r="2.4" />
            <circle class="spark" cx="360" cy="780" r="2" />
          </g>
        </svg>
      </div>

      <!-- 镀闪与光效层 -->
      <div class="layer holo" />
      <div class="layer lattice" />
      <div class="layer shine" />
      <div class="layer sweep" />
      <div class="layer vignette" />
      <div class="layer frame" />
      <div class="layer glass" />
    </div>
  </div>
</template>

<style scoped>
.card-stage {
  position: relative;
  width: 100%;
  perspective: 1100px;
  -webkit-tap-highlight-color: transparent;
}

.card-body {
  position: relative;
  height: 100%;
  border-radius: 16px;
  transform-style: preserve-3d;
  transform: rotateX(calc(var(--rx, 0) * 1deg)) rotateY(calc(var(--ry, 0) * 1deg));
  will-change: transform;
  box-shadow: 0 26px 60px -30px rgb(255 150 40 / 0.5);
}

.layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 16px;
  transform: translate3d(
    calc((var(--mx, 50) - 50) * var(--k, 0px)),
    calc((var(--my, 50) - 50) * var(--k, 0px)),
    0
  );
}

.layer > svg {
  display: block;
  width: 100%;
  height: 100%;
}

/* 层间深度差：数值越大，跟手位移越明显 */
.bg {
  --k: 0.05px;
}

.aura {
  --k: 0.12px;
  animation: aura-breathe 4.6s ease-in-out infinite;
}

.character {
  --k: 0.22px;
}

.fx {
  --k: 0.34px;
}

.holo {
  --k: 0.2px;
  opacity: 0.3;
  background: conic-gradient(
    from calc(var(--ry, 0) * 3.2deg + 40deg) at calc(var(--mx, 50) * 1%) calc(var(--my, 50) * 1%),
    #ff5f7e,
    #ffd166,
    #7cf3b0,
    #59c6ff,
    #b18cff,
    #ff5f7e
  );
  mix-blend-mode: screen;
  filter: blur(2px) saturate(1.3);
}

.lattice {
  --k: 0.3px;
  opacity: 0.3;
  background: repeating-linear-gradient(
    115deg,
    rgb(255 255 255 / 0.55) 0 1px,
    transparent 1px 8px
  );
  mix-blend-mode: overlay;
  animation: lattice-slide 7s linear infinite;
}

.shine {
  --k: 0px;
  background: radial-gradient(
    circle at calc(var(--mx, 50) * 1%) calc(var(--my, 50) * 1%),
    rgb(255 255 255 / 0.5),
    rgb(255 255 255 / 0.12) 26%,
    transparent 56%
  );
  mix-blend-mode: soft-light;
}

.sweep {
  --k: 0px;
}

.sweep::after {
  content: '';
  position: absolute;
  top: -25%;
  left: -70%;
  width: 45%;
  height: 150%;
  transform: rotate(16deg);
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.42), transparent);
  mix-blend-mode: screen;
  animation: sweep-move 4.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.vignette {
  --k: 0px;
  background: radial-gradient(120% 90% at 50% 40%, transparent 52%, rgb(0 0 0 / 0.6));
}

.frame {
  --k: 0px;
  box-shadow:
    inset 0 0 0 1.5px rgb(255 214 140 / 0.6),
    inset 0 0 0 5px rgb(0 0 0 / 0.38),
    inset 0 0 0 6.5px rgb(255 214 140 / 0.22),
    inset 0 0 70px rgb(255 140 30 / 0.14);
}

.glass {
  --k: 0px;
  background: linear-gradient(
    160deg,
    rgb(255 255 255 / 0.16),
    transparent 36%,
    transparent 72%,
    rgb(255 255 255 / 0.05)
  );
  mix-blend-mode: screen;
}

.bolt {
  stroke-dasharray: 8 6;
  animation: bolt-flicker 1.6s steps(3, end) infinite;
}

.b2 {
  animation-delay: 0.5s;
}

.b3 {
  animation-delay: 1s;
}

.spark {
  fill: #fff3c4;
  animation: spark-drift 4.2s ease-in-out infinite;
}

.spark:nth-child(2n) {
  animation-duration: 5.4s;
  animation-delay: 0.6s;
}

.spark:nth-child(3n) {
  animation-duration: 3.6s;
  animation-delay: 1.2s;
}

@keyframes aura-breathe {
  0%,
  100% {
    opacity: 0.92;
    transform: translate3d(
        calc((var(--mx, 50) - 50) * var(--k, 0px)),
        calc((var(--my, 50) - 50) * var(--k, 0px)),
        0
      )
      scale(1);
  }
  50% {
    opacity: 1;
    transform: translate3d(
        calc((var(--mx, 50) - 50) * var(--k, 0px)),
        calc((var(--my, 50) - 50) * var(--k, 0px)),
        0
      )
      scale(1.015);
  }
}

@keyframes lattice-slide {
  to {
    background-position: 120px 0;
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

@keyframes bolt-flicker {
  0%,
  100% {
    opacity: 0.15;
  }
  20% {
    opacity: 0.9;
  }
  40% {
    opacity: 0.3;
  }
  60% {
    opacity: 1;
  }
}

@keyframes spark-drift {
  0%,
  100% {
    opacity: 0.2;
    transform: translateY(0);
  }
  50% {
    opacity: 1;
    transform: translateY(-10px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .aura,
  .lattice,
  .sweep::after,
  .bolt,
  .spark {
    animation: none;
  }
}
</style>
