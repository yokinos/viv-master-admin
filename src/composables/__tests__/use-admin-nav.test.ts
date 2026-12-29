import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { useAuthStore } from '@/stores/auth'

import { useAdminNav } from '../use-admin-nav'

describe('useAdminNav', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('builds sidebar items and home path from login routes', () => {
    const authStore = useAuthStore()
    authStore.setSession({ accessToken: 'token', name: 'Admin', nickName: '超管' })
    authStore.setLoginData({
      routes: [
        {
          path: '/system',
          meta: { title: '系统设置' },
          children: [{ path: '/system/staff', meta: { title: '员工管理' } }],
        },
      ],
    })

    const nav = useAdminNav()
    expect(nav.homePath.value).toBe('/dashboard')
    expect(nav.user.value.name).toBe('超管')
    expect(nav.navMain.value[0]?.items[0]).toMatchObject({ title: 'nav.dashboard', url: '/dashboard' })
    expect(nav.navMain.value[0]?.items[1]).toMatchObject({ title: '系统设置' })
  })

  it('still shows the dashboard when login routes are empty', () => {
    const nav = useAdminNav()
    expect(nav.homePath.value).toBe('/dashboard')
    expect(nav.navMain.value[0]?.items).toEqual([
      expect.objectContaining({ title: 'nav.dashboard', url: '/dashboard' }),
    ])
  })
})
