import { describe, expect, it } from 'vitest'
import { shallowRef } from 'vue'

import { normalizeListKeyword, useListSearch } from '../use-list-search'

describe('useListSearch', () => {
  it('trims the draft keyword before applying it', () => {
    expect(normalizeListKeyword('  运营  ')).toBe('运营')
  })

  it('applies the draft only when search is triggered', () => {
    const pagination = shallowRef({ pageIndex: 2, pageSize: 10 })
    const listSearch = useListSearch(pagination)

    listSearch.keywordInput.value = '  菜单  '
    expect(listSearch.keyword.value).toBe('')
    expect(pagination.value.pageIndex).toBe(2)

    listSearch.search()
    expect(listSearch.keyword.value).toBe('菜单')
    expect(pagination.value.pageIndex).toBe(0)
  })

  it('clears draft and applied keywords on reset', () => {
    const pagination = shallowRef({ pageIndex: 3, pageSize: 10 })
    const listSearch = useListSearch(pagination)

    listSearch.keywordInput.value = '公告'
    listSearch.search()
    listSearch.reset()

    expect(listSearch.keywordInput.value).toBe('')
    expect(listSearch.keyword.value).toBe('')
    expect(pagination.value.pageIndex).toBe(0)
  })
})
