<script setup lang="ts">
import { ref } from 'vue'

import HoloCard from '@/components/card-lab/HoloCard.vue'
import { featuredCard } from '@/config/holoCard'

const levels = ['基础卡面', '立体效果', '动态画面', '专属特效', '镀闪卡面']
const level = ref(5)
const isStatic = ref(false)
</script>

<template>
  <article class="showcase">
    <h1 class="sr-only">{{ $route.meta.entry?.title }}</h1>
    <HoloCard
      :key="featuredCard.art"
      v-bind="featuredCard"
      :level="level"
      @fallback="isStatic = true"
    />
    <p v-if="isStatic" class="text-sm text-slate-500 dark:text-slate-400" role="status">
      动态效果不可用，当前显示静态卡面。
    </p>
    <fieldset v-else class="levels">
      <legend class="sr-only">卡面等级</legend>
      <label v-for="(label, index) in levels" :key="label">
        <input v-model="level" class="sr-only" type="radio" name="level" :value="index + 1" />
        <span class="option">
          <span class="number">0{{ index + 1 }}</span>
          <span class="sr-only">级</span>{{ label }}
        </span>
      </label>
    </fieldset>
  </article>
</template>

<style scoped>
.showcase {
  display: flex;
  min-height: calc(100svh - 57px);
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: clamp(22px, 4svh, 40px);
  padding: 28px 16px;
  background:
    radial-gradient(ellipse at 40% 30%, #75abed25, transparent 49%),
    radial-gradient(ellipse at 62% 75%, #d88c5020, transparent 40%);
}

.showcase :deep(.holo-card) {
  width: min(100%, 440px, max(260px, calc((100svh - 222px) * 63 / 88)));
}

.levels {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  min-width: 0;
  width: min(100%, 490px);
  padding: 4px;
  gap: 2px;
  border: 1px solid #8495ac38;
  border-radius: 16px;
  background: #ffffffb3;
  box-shadow: 0 5px 24px #14294c0a;
}

.option {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 2px;
  min-height: 52px;
  border-radius: 12px;
  font-size: clamp(11px, 3vw, 13px);
  color: #485973;
  cursor: pointer;
  transition:
    background-color 0.18s,
    color 0.18s;
}

.number {
  font: 600 10px/1.25 var(--font-mono);
  letter-spacing: 0.1em;
  color: #65758d;
}

.dark .levels {
  background: #101928cc;
}

.dark .option {
  color: #c8d4e6;
}

.dark .number {
  color: #93a7bf;
}

.option:hover {
  background: #8cabc626;
}

input:focus-visible + .option {
  outline: 2px solid #518acb;
  outline-offset: 2px;
}

input:checked + .option {
  color: #fff;
  background: #1e304a;
  box-shadow: 0 2px 6px #0b213421;
}

input:checked + .option .number {
  color: #e9cf9e;
}
</style>
