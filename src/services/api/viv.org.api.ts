import type { IPagedResult, IResponse } from '@/services/types/response.type'

import { apiFetch } from '@/lib/api-client'

export type IdLike = string | number

export interface OrgListItem {
  id: IdLike
  parentId: IdLike
  name: string
  orgCode: string
  parentName?: string | null
  level: number
  logoUrl?: string | null
  orgType: number
  remark?: string | null
  status: number
  childCount: number
}

export interface OrgMenuOption {
  id: IdLike
  parentId: IdLike
  title: string
  bitIndex: number
  status: number
}

export interface OrgActionOption {
  id: IdLike
  menuId: IdLike
  name: string
  bitIndex: number
  status: number
}

export interface OrgAppCeiling {
  clientAppId: IdLike
  name: string
  appKey: string
  included: boolean
  menuBitIndexes: number[]
  actionBitIndexes: number[]
  menus: OrgMenuOption[]
  actions: OrgActionOption[]
}

export interface OrgCeilingOutput {
  orgId: IdLike
  name: string
  orgCode: string
  apps: OrgAppCeiling[]
}

export interface OrgSellRightItem {
  systemVersionId: IdLike
  name: string
  code: string
  status: number
  included: boolean
  totalPoints: number
  usedPoints: number
  remark?: string | null
}

export interface OrgSellRightsOutput {
  orgId: IdLike
  name: string
  orgCode: string
  versions: OrgSellRightItem[]
}

export function getOrgPageApi(params: { pageIndex: number, pageSize: number, keyword?: string }) {
  return apiFetch<IResponse<IPagedResult<OrgListItem>>>('/Org/getOrgPage', {
    method: 'POST',
    body: params,
  })
}

export function saveOrgApi(params: {
  id: IdLike
  parentId: IdLike
  name: string
  orgCode: string
  logoUrl?: string
  orgType: number
  remark?: string
  status: number
}) {
  return apiFetch<IResponse<IdLike>>('/Org/saveOrg', {
    method: 'POST',
    body: params,
  })
}

export function deleteOrgApi(id: IdLike) {
  return apiFetch<IResponse<unknown>>('/Org/deleteOrg', {
    method: 'POST',
    body: { id },
  })
}

export function getOrgCeilingApi(id: IdLike) {
  return apiFetch<IResponse<OrgCeilingOutput>>('/Org/getOrgCeiling', {
    method: 'POST',
    body: { id },
  })
}

export function saveOrgCeilingApi(params: {
  orgId: IdLike
  apps: Array<{
    clientAppId: IdLike
    menuBitIndexes: number[]
    actionBitIndexes: number[]
  }>
}) {
  return apiFetch<IResponse<unknown>>('/Org/saveOrgCeiling', {
    method: 'POST',
    body: params,
  })
}

export function getOrgSellRightsApi(id: IdLike) {
  return apiFetch<IResponse<OrgSellRightsOutput>>('/Org/getOrgSellRights', {
    method: 'POST',
    body: { id },
  })
}

export function saveOrgSellRightsApi(params: {
  orgId: IdLike
  versions: Array<{
    systemVersionId: IdLike
    totalPoints: number
    remark?: string
  }>
}) {
  return apiFetch<IResponse<unknown>>('/Org/saveOrgSellRights', {
    method: 'POST',
    body: params,
  })
}
