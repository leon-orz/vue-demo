<script setup lang="ts">
import DemoPage from '@/components/DemoPage.vue'

import TextField from './TextField.vue'
import { useSignupForm } from './useSignupForm'

// 组件只负责渲染与事件绑定；表单状态和校验规则都在 useSignupForm 里。
const { form, errors, touched, submitting, submitted, touch, handleInput, submit, reset } =
  useSignupForm()
</script>

<template>
  <DemoPage>
    <div class="card">
      <form class="space-y-1" novalidate @submit.prevent="submit">
        <TextField
          v-model="form.name"
          label="昵称"
          placeholder="怎么称呼你"
          :error="touched.name ? errors.name : null"
          @blur="touch('name')"
          @input="handleInput('name')"
        />

        <TextField
          v-model="form.email"
          label="邮箱"
          type="email"
          placeholder="you@example.com"
          :error="touched.email ? errors.email : null"
          @blur="touch('email')"
          @input="handleInput('email')"
        />

        <TextField
          v-model="form.password"
          label="密码"
          type="password"
          placeholder="至少 8 位"
          :error="touched.password ? errors.password : null"
          @blur="touch('password')"
          @input="handleInput('password')"
        />

        <div class="flex flex-wrap items-center gap-3 pt-3">
          <button class="btn btn-primary" type="submit" :disabled="submitting">
            {{ submitting ? '提交中…' : '提交' }}
          </button>
          <button class="btn btn-ghost" type="button" @click="reset">重置</button>
          <span v-if="submitted" class="text-sm text-brand-600 dark:text-brand-400">
            ✓ 校验通过（演示环境不会真的发请求）
          </span>
        </div>
      </form>
    </div>

    <div
      class="mt-4 rounded-xl bg-slate-100/70 px-4 py-3 text-xs leading-5 text-slate-500 dark:bg-slate-900/60 dark:text-slate-400"
    >
      规则在 <code class="code-inline">validators.ts</code> 中是纯函数，对应单测
      <code class="code-inline">validators.test.ts</code>；表单状态由
      <code class="code-inline">useSignupForm()</code> 组合式函数管理。
    </div>
  </DemoPage>
</template>
