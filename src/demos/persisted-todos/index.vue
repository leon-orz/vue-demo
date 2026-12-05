<script setup lang="ts">
import { useLocalStorage } from '@vueuse/core'
import { computed, ref } from 'vue'

import DemoPage from '@/components/DemoPage.vue'

interface Todo {
  id: string
  title: string
  done: boolean
  createdAt: number
}

type Filter = 'all' | 'active' | 'done'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '进行中' },
  { value: 'done', label: '已完成' },
]

// 数据直接落在 localStorage，刷新页面后仍然存在。
const todos = useLocalStorage<Todo[]>('demo-lab:todos', [
  { id: 'seed-1', title: '刷新页面，这条待办仍然在', done: false, createdAt: Date.now() },
])

const draft = ref('')
// filter 只是视图状态，不写入 localStorage；todos 才会持久化。
const filter = ref<Filter>('all')

const remaining = computed(() => todos.value.filter((todo) => !todo.done).length)
const completed = computed(() => todos.value.length - remaining.value)

const counts = computed<Record<Filter, number>>(() => ({
  all: todos.value.length,
  active: remaining.value,
  done: completed.value,
}))

const visible = computed(() => {
  if (filter.value === 'active') return todos.value.filter((todo) => !todo.done)
  if (filter.value === 'done') return todos.value.filter((todo) => todo.done)
  return todos.value
})

function addTodo() {
  const title = draft.value.trim()
  if (!title) return

  todos.value.unshift({ id: crypto.randomUUID(), title, done: false, createdAt: Date.now() })
  draft.value = ''
}

function removeTodo(id: string) {
  todos.value = todos.value.filter((todo) => todo.id !== id)
}

function clearCompleted() {
  todos.value = todos.value.filter((todo) => !todo.done)
}
</script>

<template>
  <DemoPage>
    <div class="card">
      <form class="flex gap-2" @submit.prevent="addTodo">
        <input
          v-model="draft"
          class="input"
          placeholder="输入待办，回车添加"
          aria-label="新待办"
        />
        <button class="btn btn-primary shrink-0" type="submit">添加</button>
      </form>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <button
          v-for="item in FILTERS"
          :key="item.value"
          type="button"
          class="rounded-full px-3 py-1 text-xs transition"
          :class="
            filter === item.value
              ? 'bg-brand-500 text-white'
              : 'border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
          "
          @click="filter = item.value"
        >
          {{ item.label }} {{ counts[item.value] }}
        </button>

        <button
          type="button"
          class="ml-auto text-xs text-slate-400 transition hover:text-rose-500 disabled:opacity-40"
          :disabled="completed === 0"
          @click="clearCompleted"
        >
          清除已完成
        </button>
      </div>

      <TransitionGroup v-if="visible.length" tag="ul" name="list" class="relative mt-4 space-y-2">
        <li
          v-for="todo in visible"
          :key="todo.id"
          class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900/60"
        >
          <input v-model="todo.done" type="checkbox" class="size-4 accent-brand-500" />
          <span
            class="flex-1 text-sm transition"
            :class="todo.done ? 'text-slate-400 line-through' : ''"
          >
            {{ todo.title }}
          </span>
          <button
            type="button"
            class="btn btn-ghost size-7 px-0 text-rose-500"
            :aria-label="`删除 ${todo.title}`"
            @click="removeTodo(todo.id)"
          >
            ×
          </button>
        </li>
      </TransitionGroup>

      <p v-else class="mt-6 rounded-xl border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        这个分类下还没有待办。
      </p>

      <p class="mt-4 text-xs text-slate-400">
        剩余 {{ remaining }} 项 · 数据保存在
        <code class="code-inline">localStorage['demo-lab:todos']</code>
      </p>
    </div>
  </DemoPage>
</template>
