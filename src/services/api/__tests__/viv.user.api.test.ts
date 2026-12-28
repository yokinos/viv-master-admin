import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getStaffPageApi, saveStaffApi } from '../viv.user.api'

const { apiFetch } = vi.hoisted(() => ({
  apiFetch: vi.fn(),
}))

vi.mock('@/lib/api-client', () => ({ apiFetch }))

describe('viv user api', () => {
  beforeEach(() => {
    apiFetch.mockReset()
    apiFetch.mockResolvedValue({ code: 200, message: 'ok', data: null })
  })

  it('posts staff paging to the Apex user endpoint', async () => {
    await getStaffPageApi({ pageIndex: 1, pageSize: 10, keyword: 'admin' })

    expect(apiFetch).toHaveBeenCalledWith('/User/getStaffPage', {
      method: 'POST',
      body: { pageIndex: 1, pageSize: 10, keyword: 'admin' },
    })
  })

  it('posts staff saves to the Apex user endpoint', async () => {
    await saveStaffApi({
      id: 0,
      name: 'alice',
      phone: '13800000000',
      password: 'secret1',
      status: 0,
    })

    expect(apiFetch).toHaveBeenCalledWith('/User/saveStaff', {
      method: 'POST',
      body: {
        id: 0,
        name: 'alice',
        phone: '13800000000',
        password: 'secret1',
        status: 0,
      },
    })
  })
})
