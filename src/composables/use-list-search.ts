import type { PaginationState } from '@tanstack/vue-table'
import type { Ref } from 'vue'

import { shallowRef } from 'vue'

export function normalizeListKeyword(value: string) {
  return value.trim()
}

export function useListSearch(pagination: Ref<PaginationState>) {
  const keywordInput = shallowRef('')
  const keyword = shallowRef('')

  function resetPage() {
    pagination.value = { ...pagination.value, pageIndex: 0 }
  }

  function search() {
    keyword.value = normalizeListKeyword(keywordInput.value)
    resetPage()
  }

  function reset() {
    keywordInput.value = ''
    keyword.value = ''
    resetPage()
  }

  return {
    keywordInput,
    keyword,
    search,
    reset,
  }
}
