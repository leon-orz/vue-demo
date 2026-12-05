/** 每个 demo 目录下 meta.ts 的结构约定。 */
export interface DemoMeta {
  /** 首页卡片与详情页标题。 */
  title: string
  /** 一句话说明这个 demo 演示什么。 */
  description: string
  /** 首页筛选用标签。 */
  tags: string[]
  /** 排序，越小越靠前；缺省排到最后。 */
  order?: number
}
