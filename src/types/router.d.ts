import type { Entry } from '@/config/entries'

declare module 'vue-router' {
  interface RouteMeta {
    /** 由 router 在生成入口路由时注入。 */
    entry?: Entry
  }
}

export {}
