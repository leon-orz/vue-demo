import type { DemoMeta } from './demo'

declare module 'vue-router' {
  interface RouteMeta {
    /** 由 router 在生成 demo 路由时注入。 */
    demo?: DemoMeta
  }
}

export {}
