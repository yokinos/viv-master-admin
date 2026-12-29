import { describe, expect, it } from 'vitest'

import type { AppMenuRow } from '@/services/api/viv.app.api'

import { flattenMenuTree } from '../menu-tree'

function menu(partial: Partial<AppMenuRow> & Pick<AppMenuRow, 'id' | 'title'>): AppMenuRow {
  return {
    parentId: 0,
    parentTitle: '',
    type: 1,
    sort: 1,
    isVisible: true,
    status: 0,
    childCount: 0,
    subPages: [],
    actions: [],
    ...partial,
  }
}

describe('flattenMenuTree', () => {
  it('puts children right after their parent and records depth', () => {
    const rows = flattenMenuTree([
      menu({ id: 1, title: '系统设置', type: 0, sort: 2 }),
      menu({ id: 2, parentId: 1, title: '员工管理', sort: 1 }),
      menu({ id: 3, title: 'App管理', type: 0, sort: 1 }),
      menu({ id: 4, parentId: 3, title: 'App列表', sort: 1 }),
    ])

    expect(rows.map(row => [row.title, row.depth])).toEqual([
      ['App管理', 0],
      ['App列表', 1],
      ['系统设置', 0],
      ['员工管理', 1],
    ])
  })

  it('treats nodes whose parent is missing as roots', () => {
    const rows = flattenMenuTree([
      menu({ id: 2, parentId: 1, title: '员工管理', sort: 1 }),
    ])

    expect(rows).toEqual([
      expect.objectContaining({ title: '员工管理', depth: 0 }),
    ])
  })
})
