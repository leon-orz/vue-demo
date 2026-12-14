<script setup lang="ts">
import EntryView from '@/components/EntryView.vue'
import CardEffectPreview from '@/components/card-lab/CardEffectPreview.vue'
import LayeredCardPreview from '@/components/card-lab/LayeredCardPreview.vue'
import { cardEffectSchemes, cardGroups } from '@/components/card-lab/cardEffectSchemes'

const groups = cardGroups.map((group) => ({
  ...group,
  schemes: cardEffectSchemes.filter((scheme) => scheme.group === group.id),
}))

const ratioVariants = [
  { key: '63x88' as const, label: '63 × 88', note: '宝可梦 / 万智牌 / 扑克牌标准 · 0.716' },
  { key: '59x86' as const, label: '59 × 86', note: '游戏王标准 · 0.686' },
]
</script>

<template>
  <EntryView>
    <section>
      <h2 class="text-lg font-semibold tracking-tight">卡牌比例</h2>
      <p class="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
        在两张分层卡面上移动指针，比较角色轮廓、气焰和视差。两张卡均使用 CSS 和 SVG 绘制。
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
        63 × 88 为两侧气焰留出更多空间，59 × 86 让角色显得更修长。
      </p>
    </section>

    <details open class="mt-10 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
      <summary class="cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-200">
        {{ cardEffectSchemes.length }} 种 2D 效果
      </summary>
      <p class="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
        移动指针查看光影变化，点击 A3 翻面，点击 D2 触发抽卡爆发。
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
