// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { beforeAll, describe, expect, it } from 'vitest'

import App from '@/App.vue'
import { demos } from '@/demos/registry'
import router from '@/router'

// jsdom 没有实现 matchMedia，而 usePreferredDark 会用到。
beforeAll(() => {
  if (typeof window.matchMedia !== 'function') {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList
  }

  // router 的 scrollBehavior 会调用 scrollTo，jsdom 未实现。
  window.scrollTo = () => {}
})

// 挂载整个 App，并等待初始路由解析完成。
async function mountApp() {
  const wrapper = mount(App, { global: { plugins: [createPinia(), router] } })
  await router.isReady()
  await flushPromises()
  return wrapper
}

describe('demo lab', () => {
  it('首页渲染出全部 demo 卡片', async () => {
    await router.push('/')
    const wrapper = await mountApp()
    const text = wrapper.text()

    expect(text).toContain('Vue Demo Lab')
    expect(text).toContain('TAGS')
    for (const demo of demos) {
      expect(text).toContain(demo.meta.title)
      expect(text).toContain(demo.meta.description)
    }
  })

  it('每个 demo 路由都能正常挂载', async () => {
    const wrapper = await mountApp()

    for (const demo of demos) {
      await router.push(`/demos/${demo.slug}`)
      await flushPromises()

      const text = wrapper.text()
      expect(text).toContain(demo.meta.title)
      expect(text).toContain(demo.meta.description)
      expect(text).toContain('返回 demo 列表')
    }
  })
})
