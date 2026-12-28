import type { IResponse } from '@/services/types/response.type'

import { apiFetch } from '@/lib/api-client'

export interface PermissionCatalogNode {
  code?: string | null
  name: string
  kind: number
  children?: PermissionCatalogNode[] | null
}

export function getPermissionCatalogApi() {
  return apiFetch<IResponse<PermissionCatalogNode[]>>('/Permission/getCatalog', {
    method: 'POST',
    body: {},
  })
}

export function flattenPermissionCodes(nodes: PermissionCatalogNode[] | null | undefined, kind?: number) {
  const result: Array<{ code: string, name: string }> = []

  function walk(items: PermissionCatalogNode[]) {
    for (const item of items) {
      if (item.code && (kind == null || item.kind === kind))
        result.push({ code: item.code, name: item.name })
      if (item.children?.length)
        walk(item.children)
    }
  }

  walk(nodes ?? [])
  return result
}
