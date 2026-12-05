<script setup lang="ts">
import { computed, ref } from 'vue'

import { demoTags, demos } from '@/demos/registry'

const keyword = ref('')
const activeTag = ref<string | null>(null)

// 关键词匹配标题、描述和标签；标签筛选与关键词是「且」的关系。
const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()

  return demos.filter((demo) => {
    const matchesTag = !activeTag.value || demo.meta.tags.includes(activeTag.value)
    const haystack = [demo.meta.title, demo.meta.description, ...demo.meta.tags].join(' ').toLowerCase()
    const matchesKeyword = !kw || haystack.includes(kw)

    return matchesTag && matchesKeyword
  })
})

function toggleTag(tag: string) {
  activeTag.value = activeTag.value === tag ? null : tag
}
</script>

<template>
  <div>
    <section
      class="border-b border-slate-200/70 bg-gradient-to-b from-white to-slate-50 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900/40"
    >
      <div class="mx-auto w-full max-w-5xl px-4 py-14">
        <p class="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600 dark:text-brand-400">
          Vue Demo Lab
        </p>
        <h1 class="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
          用最小可运行的例子，把 Vue 3 的核心概念过一遍。
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          按目录自动注册的 demo 集合：在 src/demos 下新增一个文件夹，首页列表和路由都会自动出现。
          技术栈 Vue 3.5 + Vite 8 + TypeScript + Tailwind CSS 4。
        </p>

        <dl class="mt-8 flex gap-10 text-sm">
          <div>
            <dt class="text-xs text-slate-400">DEMOS</dt>
            <dd class="mt-1 text-2xl font-semibold tabular-nums">{{ demos.length }}</dd>
          </div>
          <div>
            <dt class="text-xs text-slate-400">TAGS</dt>
            <dd class="mt-1 text-2xl font-semibold tabular-nums">{{ demoTags.length }}</dd>
          </div>
          <div>
            <dt class="text-xs text-slate-400">ROUTER</dt>
            <dd class="mt-1 text-2xl font-semibold">auto</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="mx-auto w-full max-w-5xl px-4 py-8">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative w-full sm:max-w-xs">
          <span
            class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          >
            ⌕
          </span>
          <input
            v-model="keyword"
            type="search"
            class="input pl-9"
            placeholder="搜索标题、描述或标签"
            aria-label="搜索 demo"
          />
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-full px-3 py-1 text-xs transition"
            :class="
              activeTag === null
                ? 'bg-brand-500 text-white'
                : 'border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            "
            @click="activeTag = null"
          >
            全部
          </button>
          <button
            v-for="tag in demoTags"
            :key="tag"
            type="button"
            class="rounded-full px-3 py-1 text-xs transition"
            :class="
              activeTag === tag
                ? 'bg-brand-500 text-white'
                : 'border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            "
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </button>
        </div>
      </div>

      <div v-if="filtered.length" class="mt-6 grid gap-4 sm:grid-cols-2">
        <RouterLink
          v-for="(demo, index) in filtered"
          :key="demo.slug"
          :to="`/demos/${demo.slug}`"
          class="card group flex flex-col transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:hover:border-brand-700"
        >
          <div class="flex items-center justify-between">
            <span class="font-mono text-xs text-slate-400">
              {{ String(index + 1).padStart(2, '0') }}
            </span>
            <span
              class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500"
              aria-hidden="true"
            >
              →
            </span>
          </div>

          <h2
            class="mt-3 text-lg font-semibold tracking-tight transition group-hover:text-brand-600 dark:group-hover:text-brand-400"
          >
            {{ demo.meta.title }}
          </h2>
          <p class="mt-2 flex-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {{ demo.meta.description }}
          </p>

          <ul class="mt-4 flex flex-wrap gap-2">
            <li v-for="tag in demo.meta.tags" :key="tag" class="tag">{{ tag }}</li>
          </ul>
        </RouterLink>
      </div>

      <p v-else class="mt-10 rounded-xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        没有匹配的 demo，换个关键词或标签试试。
      </p>

      <p class="mt-8 text-xs leading-5 text-slate-400">
        新增 demo：创建 <code class="code-inline">src/demos/&lt;slug&gt;/meta.ts</code> 与
        <code class="code-inline">index.vue</code>，刷新页面即可。
      </p>
    </section>
  </div>
</template>
