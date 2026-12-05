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
    // 不写 port / strictPort：Vite 默认从 5173 起，且 strictPort 默认 false，
    // 端口被占时自动顺延到 5174、5175…，多项目并存不用额外配置。
    //
    // 必须写 host：默认的 localhost 只绑回环，且 Windows 上常解析到 ::1（IPv6 环路），
    // 与 0.0.0.0（仅 IPv4 通配）地址族不同 → 试监听不会撞 EADDRINUSE → 占用检测失效，
    // 后启动的项目会直接抢到同一个 5173。统一写 0.0.0.0，「顺延」才真正生效。
    // 代价：dev server 暴露到局域网，公共 Wi-Fi 下改成 'localhost'。
    host: '0.0.0.0',
    // 启动后自动打开默认浏览器（默认 false，这里是真实变更）。
    open: true,
    watch: {
      // Vite 默认已忽略 .git / node_modules；outDir 只在 emptyOutDir 为 true 时自动忽略，
      // 这里显式兜住 dist。Windows 上压缩/解压或杀毒扫描会短暂锁住文件，
      // fs.watch 抛 EBUSY 会让 dev server 退出，所以 zip 与编辑器原子保存的 .tmpdir 也要排除。
      ignored: ['**/*.tmpdir/**', '**/*.tmpdir', '**/dist/**', '**/dist.zip', '**/*.zip'],
    },
  },
})
