import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAuthStore } from '@/stores/auth'

import { ensureLoginData } from '../session'

const { getLoginDataApi } = vi.hoisted(() => ({
  getLoginDataApi: vi.fn(),
}))

vi.mock('@/services/api/viv.user.api', () => ({ getLoginDataApi }))

describe('ensureLoginData', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    getLoginDataApi.mockReset()
  })

  it('loads login data once for an authenticated session', async () => {
    const authStore = useAuthStore()
    authStore.setSession({ accessToken: 'token', refreshToken: 'refresh', userId: '1' })
    getLoginDataApi.mockResolvedValue({
      code: 200,
      message: 'ok',
      data: { user: { userName: 'admin', isSuperAdmin: true }, routes: [] },
    })

    await Promise.all([ensureLoginData(), ensureLoginData()])

    expect(getLoginDataApi).toHaveBeenCalledTimes(1)
    expect(authStore.loginData?.user?.userName).toBe('admin')
  })
})
