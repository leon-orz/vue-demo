import { computed, reactive, ref } from 'vue'

import { email, minLength, required, validate, type Validator } from './validators'

export interface SignupForm {
  name: string
  email: string
  password: string
}

export type SignupField = keyof SignupForm

/** 表单字段顺序：提交与重置时统一遍历。 */
const FIELDS: SignupField[] = ['name', 'email', 'password']

/** 每个字段的校验规则；规则本身是纯函数，便于单测。 */
const RULES: Record<SignupField, Validator[]> = {
  name: [required('请输入昵称'), minLength(2, '昵称至少 2 个字符')],
  email: [required('请输入邮箱'), email()],
  password: [required('请输入密码'), minLength(8, '密码至少 8 位')],
}

/**
 * 表单状态与校验逻辑全部收敛在这里；组件只负责渲染。
 * 这样同一套规则也可以复用到别的表单，或直接对纯函数写单测。
 */
export function useSignupForm() {
  const form = reactive<SignupForm>({ name: '', email: '', password: '' })

  const errors = reactive<Record<SignupField, string | null>>({
    name: null,
    email: null,
    password: null,
  })

  const touched = reactive<Record<SignupField, boolean>>({
    name: false,
    email: false,
    password: false,
  })

  const submitting = ref(false)
  const submitted = ref(false)

  function validateField(field: SignupField) {
    errors[field] = validate(form[field], RULES[field])
    return errors[field] === null
  }

  function touch(field: SignupField) {
    touched[field] = true
    validateField(field)
  }

  function handleInput(field: SignupField) {
    if (touched[field]) validateField(field)
  }

  /** 所有字段都通过规则时为 true，不依赖 touched 状态。 */
  const isValid = computed(() => FIELDS.every((field) => validate(form[field], RULES[field]) === null))

  async function submit() {
    submitted.value = false

    FIELDS.forEach((field) => {
      touched[field] = true
      validateField(field)
    })

    if (!isValid.value) return

    submitting.value = true
    // 模拟一次请求，顺便演示按钮的 loading 状态。
    await new Promise((resolve) => setTimeout(resolve, 600))
    submitting.value = false
    submitted.value = true
  }

  function reset() {
    form.name = ''
    form.email = ''
    form.password = ''
    submitted.value = false

    FIELDS.forEach((field) => {
      touched[field] = false
      errors[field] = null
    })
  }

  return {
    form,
    errors,
    touched,
    isValid,
    submitting,
    submitted,
    touch,
    handleInput,
    submit,
    reset,
  }
}
