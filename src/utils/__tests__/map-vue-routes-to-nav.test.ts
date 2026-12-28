import { describe, expect, it } from 'vitest'

import { firstNavPath, mapVueRoutesToNav } from '../map-vue-routes-to-nav'

describe('mapVueRoutesToNav', () => {
  it('maps a directory and its visible page into sidebar items', () => {
    const groups = mapVueRoutesToNav([
      {
        path: '/system',
        name: 'system',
        meta: { title: '系统设置', icon: 'setting' },
        component: 'LAYOUT',
        children: [
          {
            path: '/system/staff',
            name: 'system-staff',
            component: 'system/staff/index',
            meta: { title: '员工管理' },
            children: [
              { path: '/system/staff/list', name: 'system-staff-list', component: 'system/staff/list', meta: { title: '员工列表' } },
            ],
          },
          { path: '/system/staff/edit', name: 'hidden', meta: { title: '编辑', hidden: true } },
        ],
      },
    ])

    expect(groups).toHaveLength(1)
    expect(groups[0]?.items[0]).toMatchObject({ title: '系统设置' })
    expect(groups[0]?.items[0]).toHaveProperty('items')
    const directory = groups[0]?.items[0]
    expect(directory && 'items' in directory ? directory.items : []).toEqual([
      expect.objectContaining({ title: '员工管理', url: '/system/staff' }),
    ])
    expect(firstNavPath(groups)).toBe('/system/staff')
  })

  it('returns an empty list when routes are missing', () => {
    expect(mapVueRoutesToNav(null)).toEqual([])
    expect(firstNavPath([])).toBeUndefined()
  })
})
