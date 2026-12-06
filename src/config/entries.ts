import type { RouteComponent } from 'vue-router'

/** 首页入口与对应路由的唯一声明。新增方向时改这里 + 新建页面即可。 */
export interface Entry {
  /** 路由 name，用于路由与测试定位。 */
  name: string
  /** 路由路径，同时是首页卡片的链接。 */
  to: string
  /** 首页卡片序号。 */
  index: string
  /** 首页卡片上的英文小标题。 */
  kicker: string
  /** 页面标题：首页卡片与内页共用。 */
  title: string
  /** 一句话描述：首页卡片与内页共用。 */
  description: string
  /** 首页卡片标签。 */
  tags: readonly string[]
  /** 懒加载的页面组件。 */
  component: () => Promise<RouteComponent>
}

export const entries: readonly Entry[] = [
  {
    name: 'mini-game',
    to: '/mini-game',
    index: '01',
    kicker: 'CARD LAB',
    title: '卡牌实验',
    description: '对比卡牌比例、分层视差与全息动效，探索网页卡牌的表现方式。',
    tags: ['卡牌效果', 'SVG / Canvas', '实验原型'],
    component: () => import('@/views/CardLabView.vue'),
  },
  {
    name: 'web3d',
    to: '/web3d',
    index: '02',
    kicker: 'WEB 3D',
    title: 'Web3D',
    description: '把 3D 场景搬进浏览器：模型加载、相机控制与渲染性能，都从第一个可交互场景开始。',
    tags: ['Three.js', 'WebGL', '待实现'],
    component: () => import('@/views/Web3DView.vue'),
  },
]
