import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getSettingPageApi, saveNoticeApi } from '../viv.app-content.api'
import { getAppPageApi, saveAppApi, saveMenuApi } from '../viv.app.api'
import { getOrgPageApi, saveOrgCeilingApi } from '../viv.org.api'
import { flattenPermissionCodes, getPermissionCatalogApi } from '../viv.permission.api'
import { getVersionPageApi, saveVersionApi } from '../viv.version.api'

const { apiFetch } = vi.hoisted(() => ({
  apiFetch: vi.fn(),
}))

vi.mock('@/lib/api-client', () => ({ apiFetch }))

describe('viv admin api', () => {
  beforeEach(() => {
    apiFetch.mockReset()
    apiFetch.mockResolvedValue({ code: 200, message: 'ok', data: null })
  })

  it('posts app paging and saves', async () => {
    await getAppPageApi({ pageIndex: 1, pageSize: 10, keyword: 'viv' })
    expect(apiFetch).toHaveBeenCalledWith('/App/getAppPage', {
      method: 'POST',
      body: { pageIndex: 1, pageSize: 10, keyword: 'viv' },
    })

    await saveAppApi({
      id: 0,
      name: 'Demo',
      appKey: 'demo-app',
      platform: 0,
      clientStack: 0,
      source: 0,
      status: 0,
    })
    expect(apiFetch).toHaveBeenCalledWith('/App/saveApp', expect.objectContaining({ method: 'POST' }))
  })

  it('posts menu saves under the selected app', async () => {
    await saveMenuApi({
      clientAppId: '1',
      id: 0,
      parentId: 0,
      title: 'Home',
      type: 1,
      sort: 1,
      isVisible: true,
      status: 0,
    })
    expect(apiFetch).toHaveBeenCalledWith('/App/saveMenu', expect.objectContaining({ method: 'POST' }))
  })

  it('posts content, org, version, and permission catalog calls', async () => {
    await getSettingPageApi({ clientAppId: 1, pageIndex: 1, pageSize: 20 })
    await saveNoticeApi({
      id: 0,
      clientAppId: 1,
      bindType: 0,
      title: 'Hello',
      isPopup: false,
      isTop: false,
      startTime: '2026-12-28T00:00:00.000Z',
      endTime: '2026-12-29T00:00:00.000Z',
      status: 0,
    })
    await getOrgPageApi({ pageIndex: 1, pageSize: 10 })
    await saveOrgCeilingApi({ orgId: 1, apps: [] })
    await getVersionPageApi({ pageIndex: 1, pageSize: 10 })
    await saveVersionApi({
      id: 0,
      name: 'Basic',
      code: 'basic',
      price: 0,
      validDays: 0,
      status: 0,
      apps: [],
    })
    await getPermissionCatalogApi()

    expect(apiFetch).toHaveBeenCalledWith('/AppContent/getSettingPage', expect.anything())
    expect(apiFetch).toHaveBeenCalledWith('/Org/saveOrgCeiling', expect.anything())
    expect(apiFetch).toHaveBeenCalledWith('/SystemVersion/saveVersion', expect.anything())
    expect(apiFetch).toHaveBeenCalledWith('/Permission/getCatalog', expect.anything())
  })

  it('flattens permission catalog leaves', () => {
    expect(flattenPermissionCodes([
      {
        name: 'App',
        kind: 0,
        children: [
          { code: 'app', name: '应用管理', kind: 1 },
          { code: 'app:add', name: '新增应用', kind: 2 },
        ],
      },
    ], 2)).toEqual([{ code: 'app:add', name: '新增应用' }])
  })
})
