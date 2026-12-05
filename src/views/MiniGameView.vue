<script setup lang="ts">
import EntryView from '@/components/EntryView.vue'
</script>

<template>
  <EntryView>
    <div class="card flex min-h-48 flex-col items-center justify-center gap-2 text-center">
      <p class="text-sm font-medium">玩法流程尚未开始</p>
      <p class="max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400">
        下一步：确定引擎与渲染方式，先实现移动、碰撞、计分的最小闭环。
      </p>
    </div>
  </EntryView>
</template>
