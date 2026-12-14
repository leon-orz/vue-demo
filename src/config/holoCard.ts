import artwork from '@/assets/card-art/ultra-instinct-goku.jpg'
import type { HoloCardLevels } from '@/components/card-lab/three/holoCardScene'

/** 单张全息卡牌的内容。名称只放在底部铭牌和无障碍标签中。 */
export interface HoloCardConfig {
  art: string
  name: string
  description?: string
  plateLeft?: string
  plateRight?: string
  /** 每层开启后的强度，范围 0～1，省略时为 1。 */
  strengths?: Partial<HoloCardLevels>
}

export const featuredCard: HoloCardConfig = {
  art: artwork,
  name: '自在极意',
  description: '超越极限的自在之境，身体先于思考行动，攻守自如。',
  plateLeft: 'HERO NO. 15',
  plateRight: 'DRAGON BALL SUPER',
  strengths: { parallax: 1, dynamic: 1, effects: 1, foil: 1 },
}
