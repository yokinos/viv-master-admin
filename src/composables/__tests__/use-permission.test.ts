import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { useAuthStore } from '@/stores/auth'

import { usePermission } from '../use-permission'

describe('usePermission', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('lets a super admin pass every action check', () => {
    const authStore = useAuthStore()
    authStore.setLoginData({
      user: { isSuperAdmin: true },
      buttonList: [],
    })

    expect(usePermission().can('user:add')).toBe(true)
  })

  it('checks action codes for a normal staff account', () => {
    const authStore = useAuthStore()
    authStore.setLoginData({
      user: { isSuperAdmin: false },
      buttonList: [{ buttons: [{ actionCode: 'user:edit' }] }],
    })

    const permission = usePermission()
    expect(permission.can('user:edit')).toBe(true)
    expect(permission.can('user:add')).toBe(false)
  })
})
