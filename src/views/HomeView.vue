<script setup lang="ts">
import { entries } from '@/config/entries'
</script>

<template>
  <div>
    <section
      class="border-b border-slate-200/70 bg-gradient-to-b from-white to-slate-50 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900/40"
    >
      <div class="mx-auto w-full max-w-5xl px-4 py-14">
        <p
          class="text-xs font-semibold tracking-[0.25em] text-brand-600 uppercase dark:text-brand-400"
        >
          Vue Lab
        </p>
        <h1 class="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
          两个方向，两个入口。
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          卡牌实验与 Web3D：各自从一个能跑起来的最小版本开始，逐步长成完整的作品。
        </p>
      </div>
    </section>

    <section class="mx-auto w-full max-w-5xl px-4 py-10">
      <div class="grid gap-4 sm:grid-cols-2">
        <RouterLink
          v-for="entry in entries"
          :key="entry.to"
          :to="entry.to"
          class="card group flex flex-col transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:hover:border-brand-700"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
              {{ entry.kicker }}
            </span>
            <span class="font-mono text-xs text-slate-400">{{ entry.index }}</span>
          </div>

          <h2
            class="mt-6 text-2xl font-bold tracking-tight transition group-hover:text-brand-600 dark:group-hover:text-brand-400"
          >
            {{ entry.title }}
          </h2>
          <p class="mt-2 flex-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {{ entry.description }}
          </p>

          <div class="mt-6 flex items-center justify-between">
            <ul class="flex flex-wrap gap-2">
              <li v-for="tag in entry.tags" :key="tag" class="tag">{{ tag }}</li>
            </ul>
            <span
              class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500"
              aria-hidden="true"
            >
              →
            </span>
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
