// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { beforeAll, describe, expect, it } from 'vitest'

import App from '@/App.vue'
import { entries } from '@/config/entries'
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

describe('app', () => {
  it('首页展示所有入口', async () => {
    await router.push('/')
    const wrapper = await mountApp()
    const text = wrapper.text()

    for (const entry of entries) {
      expect(text).toContain(entry.title)
    }
  })

  it('每个入口都能打开并返回首页', async () => {
    const wrapper = await mountApp()

    for (const entry of entries) {
      await router.push(entry.to)
      await flushPromises()

      const text = wrapper.text()
      expect(text).toContain(entry.title)
      expect(text).toContain('返回首页')
    }
  })
})
