import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { demos } from '@/demos/registry'

// demo 路由完全由注册表生成；新增 demo 不需要改这个文件。
const demoRoutes: RouteRecordRaw[] = demos.map((demo) => ({
  path: `/demos/${demo.slug}`,
  name: demo.slug,
  component: demo.component,
  meta: { demo: demo.meta },
}))

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    ...demoRoutes,
    {
      path: '/:pathMatch(.*)*',
      // 未知路径回首页，避免旧链接或手输地址白屏。
      redirect: '/',
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
