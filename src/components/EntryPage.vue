<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description: string
    tags?: readonly string[]
  }>(),
  { tags: () => [] },
)
</script>

<template>
  <article class="mx-auto w-full max-w-3xl px-4 py-10">
    <RouterLink
      to="/"
      class="text-xs text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
    >
      ← 返回首页
    </RouterLink>

    <header class="mt-4">
      <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{{ title }}</h1>
      <p class="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
        {{ description }}
      </p>
      <ul v-if="tags.length" class="mt-3 flex flex-wrap gap-2">
        <li v-for="tag in tags" :key="tag" class="tag">{{ tag }}</li>
      </ul>
    </header>

    <div class="mt-8">
      <slot />
    </div>
  </article>
</template>
