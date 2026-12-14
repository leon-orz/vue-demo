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
    kicker: 'HOLO CARD',
    title: '动态全息卡牌',
    description: '移动指针观察卡面光影，点击卡牌触发脉冲，切换五档效果查看原画的变化。',
    tags: ['单卡展示', '视差', '镀闪'],
    component: () => import('@/views/HoloCardView.vue'),
  },
  {
    name: 'card-effects',
    to: '/card-effects',
    index: '02',
    kicker: 'CARD LAB',
    title: '卡牌效果对照',
    description: '对比两种卡牌比例和 13 种动效，查看视差、打光、翻面和材质的区别。',
    tags: ['CSS', 'SVG', 'Canvas'],
    component: () => import('@/views/CardLabView.vue'),
  },
  {
    name: 'web3d',
    to: '/web3d',
    index: '03',
    kicker: 'WEB 3D',
    title: 'Web3D',
    description: '把 3D 场景搬进浏览器：模型加载、相机控制与渲染性能，都从第一个可交互场景开始。',
    tags: ['Three.js', 'WebGL', '待实现'],
    component: () => import('@/views/Web3DView.vue'),
  },
]
