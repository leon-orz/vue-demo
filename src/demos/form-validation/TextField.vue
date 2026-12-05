<script setup lang="ts">
// defineModel 提供 v-model；input 事件通知父组件在输入时校验已触碰字段。
withDefaults(
  defineProps<{
    label: string
    error?: string | null
    type?: string
    placeholder?: string
  }>(),
  { error: null, type: 'text', placeholder: '' },
)

const model = defineModel<string>({ required: true })

const emit = defineEmits<{
  blur: []
  input: [value: string]
}>()

function onInput(event: Event) {
  emit('input', (event.target as HTMLInputElement).value)
}
</script>

<template>
  <label class="block">
    <span class="label">{{ label }}</span>
    <input
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      class="input mt-1"
      :class="error ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-400/30' : ''"
      :aria-invalid="Boolean(error)"
      @blur="emit('blur')"
      @input="onInput"
    />
    <span class="mt-1 block min-h-4 text-xs text-rose-500">{{ error }}</span>
  </label>
</template>
