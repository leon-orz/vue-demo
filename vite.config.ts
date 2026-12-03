import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    watch: {
      // 编辑器/工具会先创建 .*.tmpdir 临时目录再改名，
      // Windows 上 chokidar 监听这些瞬时文件会报 EBUSY 并可能让 dev server 退出。
      ignored: ['**/*.tmpdir/**', '**/*.tmpdir'],
    },
  },
})
