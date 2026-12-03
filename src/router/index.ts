import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { demos } from '@/demos/registry'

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
      redirect: '/',
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
