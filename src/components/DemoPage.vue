<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
// 标题、描述与标签由路由 meta 注入，demo 页面只负责自己的内容。
const meta = computed(() => route.meta.demo)
</script>

<template>
  <article class="mx-auto w-full max-w-3xl px-4 py-10">
    <RouterLink
      to="/"
      class="text-xs text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
    >
      ← 返回 demo 列表
    </RouterLink>

    <header class="mt-4">
      <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{{ meta?.title }}</h1>
      <p class="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
        {{ meta?.description }}
      </p>
      <ul v-if="meta?.tags.length" class="mt-3 flex flex-wrap gap-2">
        <li v-for="tag in meta.tags" :key="tag" class="tag">{{ tag }}</li>
      </ul>
    </header>

    <div class="mt-8">
      <slot />
    </div>
  </article>
</template>
