import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { entries } from '@/config/entries'

// 入口页由 entries 派生；新增方向只改 entries 与页面文件。
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  ...entries.map((entry) => ({
    path: entry.to,
    name: entry.name,
    component: entry.component,
    meta: { entry },
  })),
  {
    path: '/:pathMatch(.*)*',
    // 未知路径回首页，避免旧链接或手输地址白屏。
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

export default router
