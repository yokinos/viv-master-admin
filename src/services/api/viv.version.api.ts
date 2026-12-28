import type { IPagedResult, IResponse } from '@/services/types/response.type'

import { apiFetch } from '@/lib/api-client'

export type IdLike = string | number

export interface VersionAppLink {
  clientAppId: IdLike
  menuIds: IdLike[]
  actionIds: IdLike[]
}

export interface VersionListItem {
  id: IdLike
  name: string
  code: string
  price: IdLike
  validDays: number
  description?: string | null
  remark?: string | null
  status: number
  apps: VersionAppLink[]
  clientAppIds: IdLike[]
  appCount: number
}

export function getVersionPageApi(params: { pageIndex: number, pageSize: number, keyword?: string }) {
  return apiFetch<IResponse<IPagedResult<VersionListItem>>>('/SystemVersion/getVersionPage', {
    method: 'POST',
    body: params,
  })
}

export function saveVersionApi(params: {
  id: IdLike
  name: string
  code: string
  price: number
  validDays: number
  description?: string
  remark?: string
  status: number
  apps: Array<{
    clientAppId: IdLike
    menuIds: IdLike[]
    actionIds: IdLike[]
  }>
}) {
  return apiFetch<IResponse<IdLike>>('/SystemVersion/saveVersion', {
    method: 'POST',
    body: params,
  })
}
