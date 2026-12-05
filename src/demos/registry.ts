import type { Component } from 'vue'

import type { DemoMeta } from '@/types/demo'

export interface DemoEntry {
  /** 目录名，同时用作路由 slug。 */
  slug: string
  meta: DemoMeta
  /** 懒加载的 demo 页面组件。 */
  component: () => Promise<Component>
}

/*
 * 约定：src/demos/<slug>/index.vue + src/demos/<slug>/meta.ts。
 * 这两个 glob 就是「目录即 demo」的全部魔法：新增目录后无需改任何注册代码。
 */
const pageModules = import.meta.glob<Component>('./*/index.vue')
const metaModules = import.meta.glob<{ default: DemoMeta }>('./*/meta.ts', { eager: true })

const entries: DemoEntry[] = []

for (const [file, mod] of Object.entries(metaModules)) {
  const slug = file.split('/').at(-2)
  const component = slug ? pageModules[`./${slug}/index.vue`] : undefined

  if (!slug || !component) {
    console.warn(`[demo] ${file} 缺少同级的 index.vue，已跳过。`)
    continue
  }

  entries.push({ slug, meta: mod.default, component })
}

/** 按 meta.order 升序排列的 demo 列表。 */
export const demos = entries.sort((a, b) => (a.meta.order ?? 999) - (b.meta.order ?? 999))

/** 首页筛选用到的全部标签（按中文排序）。 */
export const demoTags = [...new Set(demos.flatMap((demo) => demo.meta.tags))].sort((a, b) =>
  a.localeCompare(b, 'zh-Hans-CN'),
)
