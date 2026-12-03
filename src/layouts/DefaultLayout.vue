<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useAppStore } from '@/stores/app'

const app = useAppStore()
const { isDark } = storeToRefs(app)
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header
      class="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80"
    >
      <div class="mx-auto flex h-14 w-full max-w-5xl items-center gap-4 px-4">
        <RouterLink to="/" class="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span
            class="grid size-7 place-items-center rounded-lg bg-brand-500 text-sm font-bold text-white"
            aria-hidden="true"
          >
            V
          </span>
          <span>Vue Demo Lab</span>
        </RouterLink>

        <nav class="ml-auto flex items-center gap-1 text-sm">
          <RouterLink
            to="/"
            class="rounded-lg px-2.5 py-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            首页
          </RouterLink>
          <a
            href="https://cn.vuejs.org/guide/"
            target="_blank"
            rel="noreferrer"
            class="hidden rounded-lg px-2.5 py-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-block dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            文档
          </a>
          <button
            type="button"
            class="btn btn-ghost size-9 px-0 text-base"
            :aria-label="isDark ? '切换到浅色模式' : '切换到深色模式'"
            @click="app.toggleDark()"
          >
            <span aria-hidden="true">{{ isDark ? '☀' : '☾' }}</span>
          </button>
        </nav>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer
      class="border-t border-slate-200/70 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500"
    >
      <p>Vue 3.5 · Vite 8 · TypeScript 6 · Tailwind CSS 4 · Pinia 4 · Vitest 5</p>
      <p class="mt-1">目录即 demo：在 src/demos 下新建文件夹，首页与路由自动出现。</p>
    </footer>
  </div>
</template>
