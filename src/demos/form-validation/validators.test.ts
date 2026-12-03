import { describe, expect, it } from 'vitest'

import { email, minLength, required, validate } from './validators'

describe('validators', () => {
  it('required 拒绝空字符串与纯空白', () => {
    expect(required()('')).toBe('此项必填')
    expect(required()('   ')).toBe('此项必填')
    expect(required()('Vue')).toBeNull()
  })

  it('minLength 支持自定义提示', () => {
    expect(minLength(3)('ab')).toBe('至少 3 个字符')
    expect(minLength(3, '太短了')('ab')).toBe('太短了')
    expect(minLength(3)('abc')).toBeNull()
  })

  it('email 校验基本格式', () => {
    expect(email()('not-an-email')).toBe('邮箱格式不正确')
    expect(email()('a@b')).toBe('邮箱格式不正确')
    expect(email()('me@example.com')).toBeNull()
  })

  it('validate 返回第一条错误，全部通过返回 null', () => {
    const rules = [required('必填'), minLength(2, '太短')]

    expect(validate('', rules)).toBe('必填')
    expect(validate('a', rules)).toBe('太短')
    expect(validate('ab', rules)).toBeNull()
  })
})
