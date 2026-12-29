// @vitest-environment happy-dom

import { beforeEach, describe, expect, it } from 'vitest'

import {
  clearRememberedLogin,
  readRememberedLogin,
  REMEMBER_LOGIN_KEY,
  writeRememberedLogin,
} from '../remember-login'

describe('remember login storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('round-trips remembered credentials', () => {
    writeRememberedLogin({ userName: '13800000000', password: 'secret' })
    expect(readRememberedLogin()).toEqual({ userName: '13800000000', password: 'secret' })
  })

  it('returns null for missing or invalid payloads', () => {
    expect(readRememberedLogin()).toBeNull()

    localStorage.setItem(REMEMBER_LOGIN_KEY, '{')
    expect(readRememberedLogin()).toBeNull()

    localStorage.setItem(REMEMBER_LOGIN_KEY, JSON.stringify({ userName: '13800000000' }))
    expect(readRememberedLogin()).toBeNull()
  })

  it('clears remembered credentials', () => {
    writeRememberedLogin({ userName: '13800000000', password: 'secret' })
    clearRememberedLogin()
    expect(readRememberedLogin()).toBeNull()
    expect(localStorage.getItem(REMEMBER_LOGIN_KEY)).toBeNull()
  })
})
