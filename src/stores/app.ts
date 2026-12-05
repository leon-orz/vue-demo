import { useLocalStorage, usePreferredDark } from '@vueuse/core'
import { defineStore } from 'pinia'

/** 与 index.html 里的内联脚本保持同一个 key。 */
const DARK_KEY = 'demo-lab:dark'

export const useAppStore = defineStore('app', () => {
  const prefersDark = usePreferredDark()
  // 首次访问跟随系统偏好；已有本地值时以 localStorage 为准。
  const isDark = useLocalStorage(DARK_KEY, prefersDark.value)

  function toggleDark() {
    isDark.value = !isDark.value
  }

  function setDark(value: boolean) {
    isDark.value = value
  }

  return { isDark, toggleDark, setDark }
})
