<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EntryPage from '@/components/EntryPage.vue'

const route = useRoute()
const entry = computed(() => route.meta.entry)
</script>

<template>
  <EntryPage v-if="entry" :title="entry.title" :description="entry.description" :tags="entry.tags">
    <slot />
  </EntryPage>
  <p v-else class="mx-auto w-full max-w-3xl px-4 py-10 text-sm text-slate-500">
    页面信息缺失，请检查入口配置。
  </p>
</template>
