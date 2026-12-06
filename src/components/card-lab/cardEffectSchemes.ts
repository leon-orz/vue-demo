/** 卡牌效果方案：一个方案 = 一种实现取向，供上手对比后再定正式版。 */

export type CardGroup = 'stereo' | 'motion' | 'foil' | 'fx' | 'ultimate'

export interface CardScheme {
  /** 方案编号，如 A1。 */
  code: string
  /** 所属分组。 */
  group: CardGroup
  /** 方案名。 */
  name: string
  /** 一句话技术要点。 */
  tech: string
  /** 渲染变体，由 CardEffectPreview 分发。 */
  variant:
    | 'parallax'
    | 'sheen'
    | 'flip'
    | 'breathe'
    | 'sway'
    | 'flow'
    | 'holo'
    | 'laser'
    | 'rarity'
    | 'sweep'
    | 'burst'
    | 'enter'
    | 'ultimate'
  /** 主色相，0–360，用来区分不同方案的主色。 */
  hue: number
}

export interface CardGroupMeta {
  id: CardGroup
  title: string
  hint: string
}

export const cardGroups: readonly CardGroupMeta[] = [
  {
    id: 'stereo',
    title: '立体效果',
    hint: '视角驱动：卡面整体跟着指针倾，立体感来自卡面与边框之间的层间差。',
  },
  {
    id: 'motion',
    title: '动态画面',
    hint: '时间驱动：不碰鼠标也在动，靠动画循环或逐帧绘制。',
  },
  {
    id: 'foil',
    title: '镀闪卡面',
    hint: '材质驱动：同一张插画，只换叠加的金属/彩虹/条纹材质层。',
  },
  {
    id: 'fx',
    title: '特效',
    hint: '事件驱动：扫光、爆发、入场，服务于抽卡与获得瞬间。',
  },
  {
    id: 'ultimate',
    title: '组合效果',
    hint: '把立体 + 镀闪 + 特效叠在一起，看接近成品的形态。',
  },
]

export const cardEffectSchemes: readonly CardScheme[] = [
  {
    code: 'A1',
    group: 'stereo',
    name: '多层视差倾斜',
    tech: '5 层按深度反向位移，指针驱动 + 阻尼插值',
    variant: 'parallax',
    hue: 265,
  },
  {
    code: 'A2',
    group: 'stereo',
    name: '跟随打光',
    tech: '径向高光跟指针，内阴影与边缘光同步偏移',
    variant: 'sheen',
    hue: 205,
  },
  {
    code: 'A3',
    group: 'stereo',
    name: '3D 翻面',
    tech: '双面 backface-visibility，点击翻转，边缘厚度高光',
    variant: 'flip',
    hue: 190,
  },
  {
    code: 'B1',
    group: 'motion',
    name: '呼吸浮动',
    tech: '光晕呼吸 + 卡面浮动，纯 CSS 时间驱动',
    variant: 'breathe',
    hue: 150,
  },
  {
    code: 'B2',
    group: 'motion',
    name: '分层律动',
    tech: '光环旋转 / 光点漂移 / 主体呼吸，三种不同周期叠加',
    variant: 'sway',
    hue: 320,
  },
  {
    code: 'B3',
    group: 'motion',
    name: 'Canvas 能量流',
    tech: '2D canvas 逐帧粒子，悬停才启动，离开即停',
    variant: 'flow',
    hue: 35,
  },
  {
    code: 'C1',
    group: 'foil',
    name: '全息幻彩',
    tech: 'conic 彩虹 + screen 混合，色相随视角角度偏移',
    variant: 'holo',
    hue: 280,
  },
  {
    code: 'C2',
    group: 'foil',
    name: '镭射条纹',
    tech: '45° 重复条纹 + 金属底 + 条纹位移 + 扫光',
    variant: 'laser',
    hue: 45,
  },
  {
    code: 'C3',
    group: 'foil',
    name: '稀有度三档',
    tech: '同一套资产，只改材质参数出 普通 / 闪 / 全息',
    variant: 'rarity',
    hue: 210,
  },
  {
    code: 'D1',
    group: 'fx',
    name: '光扫 · 星芒',
    tech: '斜向光带周期扫过 + 四角星芒闪烁',
    variant: 'sweep',
    hue: 195,
  },
  {
    code: 'D2',
    group: 'fx',
    name: '抽卡爆发',
    tech: '点击触发：放大 + 放射光 + 12 颗粒子飞散 + 边框闪光',
    variant: 'burst',
    hue: 20,
  },
  {
    code: 'D3',
    group: 'fx',
    name: '入场归位',
    tech: '缩小 + 模糊 + 倾斜 → 归位，含光带落定',
    variant: 'enter',
    hue: 240,
  },
  {
    code: 'E1',
    group: 'ultimate',
    name: '旗舰组合',
    tech: '视差 + 全息 + 扫光 + 呼吸，四层叠加的成品形态',
    variant: 'ultimate',
    hue: 300,
  },
]
