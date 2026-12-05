import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // forks 池会 fork 子进程；在受限沙箱 / Windows 管道受限环境里更容易失败。
    // 当前测试规模用线程池足够，也更快。
    pool: 'threads',
  },
})
