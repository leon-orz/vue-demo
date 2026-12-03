<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { watchEffect } from 'vue'

import DefaultLayout from '@/layouts/DefaultLayout.vue'
import { useAppStore } from '@/stores/app'

const app = useAppStore()
const { isDark } = storeToRefs(app)

// 单一数据源：store 里的 isDark 决定 <html class="dark">。
watchEffect(() => {
  document.documentElement.classList.toggle('dark', isDark.value)
})
</script>

<template>
  <DefaultLayout>
    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.path" />
    </RouterView>
  </DefaultLayout>
</template>
