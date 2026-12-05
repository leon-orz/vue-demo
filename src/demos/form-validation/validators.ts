/** 校验函数：通过返回 null，失败返回错误文案。 */
export type Validator = (value: string) => string | null

/** 必填：纯空白字符也算空；可自定义提示。 */
export const required =
  (message = '此项必填'): Validator =>
  (value) =>
    value.trim().length > 0 ? null : message

/** 最小长度：未传提示时使用「至少 N 个字符」。 */
export const minLength =
  (min: number, message?: string): Validator =>
  (value) =>
    value.length >= min ? null : (message ?? `至少 ${min} 个字符`)

/** 邮箱格式：足够演示用的宽松规则。 */
export const email =
  (message = '邮箱格式不正确'): Validator =>
  (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : message

/** 依次执行规则，返回第一条错误；全部通过返回 null。 */
export function validate(value: string, rules: Validator[]): string | null {
  for (const rule of rules) {
    const error = rule(value)
    if (error) return error
  }

  return null
}
