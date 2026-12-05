<script setup lang="ts">
import { computed, reactive, ref, toRefs, watch } from 'vue'

import DemoPage from '@/components/DemoPage.vue'

// 购物车状态用 reactive 建模，computed 只做派生，watch 记录 total 的变化。
interface Product {
  id: number
  name: string
  price: number
  emoji: string
}

const products = reactive<Product[]>([
  { id: 1, name: '机械键盘', price: 399, emoji: '⌨️' },
  { id: 2, name: '无线鼠标', price: 199, emoji: '🖱️' },
  { id: 3, name: '显示器', price: 1299, emoji: '🖥️' },
])

const cart = reactive<Record<number, number>>({ 1: 1, 2: 0, 3: 0 })

const total = computed(() => products.reduce((sum, p) => sum + p.price * (cart[p.id] ?? 0), 0))
const itemCount = computed(() => Object.values(cart).reduce((sum, n) => sum + n, 0))

const watchLog = ref<string[]>([])
watch(total, (next, prev) => {
  watchLog.value.unshift(`total：${prev} → ${next}`)
  if (watchLog.value.length > 4) watchLog.value.pop()
})

function change(id: number, delta: number) {
  cart[id] = Math.max(0, (cart[id] ?? 0) + delta)
}

const profile = reactive({ nickname: 'Vue 学习者', city: '上海' })
const { nickname, city } = toRefs(profile)
const nicknameLength = computed(() => nickname.value.trim().length)
</script>

<template>
  <DemoPage>
    <section>
      <h2 class="text-lg font-semibold">购物车</h2>
      <p class="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
        <code class="code-inline">products</code> / <code class="code-inline">cart</code> 是
        reactive，<code class="code-inline">total</code> / <code class="code-inline">itemCount</code>
        是 computed；total 变化时由 watch 记录日志。
      </p>

      <ul class="mt-4 grid gap-3 sm:grid-cols-3">
        <li v-for="p in products" :key="p.id" class="card p-4">
          <div class="flex items-center justify-between">
            <span class="text-2xl" aria-hidden="true">{{ p.emoji }}</span>
            <span class="text-sm font-medium text-slate-500 dark:text-slate-400">¥{{ p.price }}</span>
          </div>
          <p class="mt-2 text-sm font-semibold">{{ p.name }}</p>
          <div class="mt-3 flex items-center justify-between">
            <div class="flex items-center gap-1">
              <button
                type="button"
                class="btn btn-ghost size-7 px-0 text-base"
                :disabled="(cart[p.id] ?? 0) === 0"
                :aria-label="`减少 ${p.name}`"
                @click="change(p.id, -1)"
              >
                −
              </button>
              <span class="w-6 text-center text-sm tabular-nums">{{ cart[p.id] ?? 0 }}</span>
              <button
                type="button"
                class="btn btn-ghost size-7 px-0 text-base"
                :aria-label="`增加 ${p.name}`"
                @click="change(p.id, 1)"
              >
                +
              </button>
            </div>
            <span class="text-xs text-slate-400">¥{{ p.price * (cart[p.id] ?? 0) }}</span>
          </div>
        </li>
      </ul>

      <div
        class="mt-3 flex flex-wrap items-center gap-4 rounded-xl bg-slate-100/80 px-4 py-3 text-sm dark:bg-slate-800/60"
      >
        <span>共 <b class="tabular-nums">{{ itemCount }}</b> 件</span>
        <span>
          合计
          <b class="tabular-nums text-brand-600 dark:text-brand-400">¥{{ total }}</b>
        </span>
        <span class="ml-auto text-xs text-slate-500 dark:text-slate-400">
          computed 缓存：依赖不变就不会重算
        </span>
      </div>

      <div class="mt-3 rounded-xl border border-slate-200/80 px-4 py-3 dark:border-slate-800">
        <p class="text-xs text-slate-500 dark:text-slate-400">watch 日志（最近 4 条）</p>
        <ul class="mt-1 space-y-1 font-mono text-xs text-slate-500 dark:text-slate-400">
          <li v-for="(line, index) in watchLog" :key="index" class="truncate">{{ line }}</li>
          <li v-if="watchLog.length === 0" class="text-slate-400">调整商品数量后这里会出现记录。</li>
        </ul>
      </div>
    </section>

    <section class="mt-10">
      <h2 class="text-lg font-semibold">toRefs：解构后仍是响应式</h2>
      <p class="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
        直接解构 reactive 对象会丢失响应式，<code class="code-inline">toRefs(profile)</code>
        把每个字段转成 ref，v-model 依然写回原对象。
      </p>

      <div class="card mt-4">
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">
            <span class="label">昵称</span>
            <input v-model="nickname" class="input mt-1" />
          </label>
          <label class="block">
            <span class="label">城市</span>
            <input v-model="city" class="input mt-1" />
          </label>
        </div>
        <p class="mt-3 text-sm text-slate-500 dark:text-slate-400">
          当前：{{ nickname }} · {{ city }}（昵称 {{ nicknameLength }} 字）
        </p>
      </div>
    </section>
  </DemoPage>
</template>
