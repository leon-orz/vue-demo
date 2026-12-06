<script setup lang="ts">
import { computed } from 'vue'

import EntryView from '@/components/EntryView.vue'
import CardEffectPreview from '@/components/card-lab/CardEffectPreview.vue'
import LayeredCardPreview from '@/components/card-lab/LayeredCardPreview.vue'
import { cardGroups, cardEffectSchemes } from '@/components/card-lab/cardEffectSchemes'

const groups = computed(() =>
  cardGroups.map((group) => ({
    ...group,
    schemes: cardEffectSchemes.filter((scheme) => scheme.group === group.id),
  })),
)

const ratioVariants = [
  { key: '63x88' as const, label: '63 × 88', note: '宝可梦 / 万智牌 / 扑克牌标准 · 0.716' },
  { key: '59x86' as const, label: '59 × 86', note: '游戏王标准 · 0.686' },
]
</script>

<template>
  <EntryView>
    <section>
      <p class="text-sm leading-6 text-slate-600 dark:text-slate-300">
        同一张卡、两种标准比例并排对比。纯 CSS + SVG 实现（<b>没有 WebGL 依赖</b>，所以一定能显示），
        鼠标移上去有倾斜与层间视差，全息/镭射/扫光都在。
      </p>
      <p class="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
        角色是分层矢量剪影：金色炸发 + 道服 + 气焰 + 能量环，不画脸、只留发光眼缝，避免"不像"的问题。
      </p>

      <div class="mt-6 grid gap-8 sm:grid-cols-2 sm:gap-6">
        <figure v-for="item in ratioVariants" :key="item.key" class="min-w-0">
          <LayeredCardPreview :ratio="item.key" />
          <figcaption class="mt-3 text-center">
            <p class="text-xs font-medium text-slate-700 dark:text-slate-200">
              {{ item.label }}
            </p>
            <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{{ item.note }}</p>
          </figcaption>
        </figure>
      </div>

      <p class="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
        对比要点：63×88 更宽、横向气焰有呼吸空间；59×86 更瘦长、角色显得更高更"立"。
      </p>
    </section>

    <details class="mt-10 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
      <summary class="cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-200">
        备选方案：13 种 2D 效果（点击展开对照）
      </summary>
      <p class="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
        同一张卡的纯 CSS / SVG / Canvas 实现，用于和上面的分层版对比观感与成本。A3、D2 可点击。
      </p>

      <div class="mt-6 space-y-10">
        <section v-for="group in groups" :key="group.id">
          <header class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 class="text-base font-semibold tracking-tight">{{ group.title }}</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">{{ group.hint }}</p>
          </header>

          <div class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <article
              v-for="scheme in group.schemes"
              :key="scheme.code"
              class="min-w-0"
              :class="{ 'col-span-2 sm:col-span-3': scheme.variant === 'rarity' }"
            >
              <CardEffectPreview :scheme="scheme" />
              <div class="mt-2">
                <p class="text-xs font-medium text-slate-700 dark:text-slate-200">
                  <span class="font-mono text-[11px] text-brand-600 dark:text-brand-400">
                    {{ scheme.code }}
                  </span>
                  {{ scheme.name }}
                </p>
                <p class="mt-0.5 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                  {{ scheme.tech }}
                </p>
              </div>
            </article>
          </div>
        </section>
      </div>
    </details>
  </EntryView>
</template>
