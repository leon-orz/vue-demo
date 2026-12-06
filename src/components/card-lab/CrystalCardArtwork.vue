<script setup lang="ts">
/** 卡面插画：纯内联 SVG + 色相变量，不依赖任何图片资源。 */
defineProps<{ animate?: boolean }>()
</script>

<template>
  <svg class="card-art" :class="{ 'is-rotating': animate }" viewBox="0 0 280 360" aria-hidden="true">
    <g class="rings">
      <circle cx="140" cy="148" r="100" />
      <circle cx="140" cy="148" r="78" />
      <circle cx="140" cy="148" r="56" />
    </g>

    <g class="sparks">
      <circle cx="46" cy="84" r="2.2" />
      <circle cx="238" cy="112" r="1.7" />
      <circle cx="208" cy="50" r="1.4" />
      <circle cx="70" cy="222" r="1.8" />
      <circle cx="230" cy="240" r="1.5" />
      <circle cx="112" cy="34" r="1.3" />
      <circle cx="198" cy="68" r="1.1" />
    </g>

    <g class="crystal">
      <polygon class="shard" points="140,38 205,108 186,214 94,214 75,108" />
      <polygon class="facet" points="140,74 177,114 164,196 116,196 103,114" />
      <path class="seam" d="M140 74 L140 196 M103 114 L177 114 M75 108 L205 108" />
    </g>

    <g class="orbit">
      <ellipse cx="140" cy="150" rx="116" ry="42" />
    </g>
  </svg>
</template>

<style scoped>
.card-art {
  display: block;
  width: 100%;
  height: 100%;
}

.rings circle {
  fill: none;
  stroke: hsl(var(--h) 90% 72% / 0.32);
  stroke-width: 1;
  stroke-dasharray: 3 12;
}

.rings circle:nth-child(2) {
  stroke-dasharray: 2 18;
  opacity: 0.8;
}

.rings circle:nth-child(3) {
  stroke-dasharray: 1 10;
  opacity: 0.5;
}

.sparks circle {
  fill: hsl(var(--h) 100% 88% / 0.9);
}

.crystal .shard {
  fill: hsl(var(--h) 88% 60% / 0.92);
  stroke: hsl(var(--h) 100% 94% / 0.85);
  stroke-width: 1.2;
  filter: drop-shadow(0 0 10px hsl(var(--h) 95% 62% / 0.9));
}

.crystal .facet {
  fill: hsl(var(--h) 100% 97% / 0.24);
}

.crystal .seam {
  fill: none;
  stroke: hsl(0 0% 100% / 0.42);
  stroke-width: 0.8;
}

.orbit ellipse {
  fill: none;
  stroke: hsl(var(--h) 90% 76% / 0.26);
  stroke-dasharray: 2 7;
}

.is-rotating .rings {
  transform-box: view-box;
  transform-origin: 140px 148px;
  animation: art-spin 26s linear infinite;
}

.is-rotating .orbit {
  transform-box: view-box;
  transform-origin: 140px 148px;
  animation: art-swing 11s ease-in-out infinite alternate;
}

.is-rotating .sparks circle {
  animation: art-twinkle 3.4s ease-in-out infinite;
}

.is-rotating .sparks circle:nth-child(2n) {
  animation-delay: 0.9s;
}

.is-rotating .sparks circle:nth-child(3n) {
  animation-delay: 1.7s;
}

@keyframes art-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes art-swing {
  from {
    transform: rotate(-9deg);
  }
  to {
    transform: rotate(9deg);
  }
}

@keyframes art-twinkle {
  0%,
  100% {
    opacity: 0.25;
  }
  50% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .is-rotating .rings,
  .is-rotating .orbit,
  .is-rotating .sparks circle {
    animation: none;
  }
}
</style>
