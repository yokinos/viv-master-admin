import type { IPagedResult, IResponse } from '@/services/types/response.type'

import { apiFetch } from '@/lib/api-client'

export type IdLike = string | number

export interface ClientAppListItem {
  id: IdLike
  appKey?: string | null
  name?: string | null
  platform: number
  clientStack: number
  source: number
  status: number
  packageName?: string | null
  bundleId?: string | null
  remark?: string | null
}

export interface SaveAppOutput {
  id: IdLike
  appSecret?: string | null
}

export interface MenuOption {
  id: IdLike
  parentId: IdLike
  title: string
  sort: number
  type: number
}

export interface MenuSubPageAdmin {
  id: IdLike
  menuId: IdLike
  title: string
  sort: number
  isVisible: boolean
  routeConfig?: string | null
  remark?: string | null
  status: number
}

export interface MenuAdminAction {
  id: IdLike
  menuId: IdLike
  name: string
  actionCode?: string | null
  sort: number
  remark?: string | null
  status: number
}

export interface AppMenuRow {
  id: IdLike
  parentId: IdLike
  parentTitle: string
  title: string
  menuCode?: string | null
  type: number
  icon?: string | null
  sort: number
  isVisible: boolean
  routeConfig?: string | null
  description?: string | null
  status: number
  childCount: number
  subPages: MenuSubPageAdmin[]
  actions: MenuAdminAction[]
}

export interface PermissionNode {
  id: IdLike
  title: string
  kind: number
  children?: PermissionNode[] | null
}

export interface AppVersionListItem {
  id: IdLike
  clientAppId: IdLike
  versionCode: number
  version: string
  updateRemark?: string | null
  downloadUrl?: string | null
  updateType: number
  status: number
}

export function getAppPageApi(params: { pageIndex: number, pageSize: number, keyword?: string }) {
  return apiFetch<IResponse<IPagedResult<ClientAppListItem>>>('/App/getAppPage', {
    method: 'POST',
    body: params,
  })
}

export function getAppApi(id: IdLike) {
  return apiFetch<IResponse<ClientAppListItem>>('/App/getApp', {
    method: 'POST',
    body: { id },
  })
}

export function saveAppApi(params: {
  id: IdLike
  name: string
  appKey: string
  platform: number
  clientStack: number
  source: number
  status: number
  packageName?: string
  bundleId?: string
  remark?: string
}) {
  return apiFetch<IResponse<SaveAppOutput>>('/App/saveApp', {
    method: 'POST',
    body: params,
  })
}

export function getMenuOptionsApi(id: IdLike) {
  return apiFetch<IResponse<MenuOption[]>>('/App/getMenuOptions', {
    method: 'POST',
    body: { id },
  })
}

export function getAppPermissionsApi(id: IdLike) {
  return apiFetch<IResponse<PermissionNode[]>>('/App/getAppPermissions', {
    method: 'POST',
    body: { id },
  })
}

export function getMenuPageApi(params: {
  clientAppId: IdLike
  pageIndex: number
  pageSize: number
  keyword?: string
}) {
  return apiFetch<IResponse<IPagedResult<AppMenuRow>>>('/App/getMenuPage', {
    method: 'POST',
    body: params,
  })
}

export function saveMenuApi(params: {
  clientAppId: IdLike
  id: IdLike
  parentId: IdLike
  title: string
  type: number
  menuCode?: string
  icon?: string
  sort: number
  isVisible: boolean
  routeConfig?: string
  description?: string
  status: number
}) {
  return apiFetch<IResponse<unknown>>('/App/saveMenu', {
    method: 'POST',
    body: params,
  })
}

export function deleteMenuApi(params: { clientAppId: IdLike, id: IdLike }) {
  return apiFetch<IResponse<unknown>>('/App/deleteMenu', {
    method: 'POST',
    body: params,
  })
}

export function saveMenuActionApi(params: {
  clientAppId: IdLike
  id: IdLike
  menuId: IdLike
  name: string
  actionCode?: string
  sort: number
  remark?: string
  status: number
}) {
  return apiFetch<IResponse<unknown>>('/App/saveMenuAction', {
    method: 'POST',
    body: params,
  })
}

export function deleteMenuActionApi(params: { clientAppId: IdLike, id: IdLike }) {
  return apiFetch<IResponse<unknown>>('/App/deleteMenuAction', {
    method: 'POST',
    body: params,
  })
}

export function saveMenuSubPageApi(params: {
  clientAppId: IdLike
  id: IdLike
  menuId: IdLike
  title: string
  routeConfig?: string
  sort: number
  isVisible: boolean
  remark?: string
  status: number
}) {
  return apiFetch<IResponse<unknown>>('/App/saveMenuSubPage', {
    method: 'POST',
    body: params,
  })
}

export function deleteMenuSubPageApi(params: { clientAppId: IdLike, id: IdLike }) {
  return apiFetch<IResponse<unknown>>('/App/deleteMenuSubPage', {
    method: 'POST',
    body: params,
  })
}

export function getAppVersionPageApi(params: {
  clientAppId: IdLike
  pageIndex: number
  pageSize: number
  keyword?: string
}) {
  return apiFetch<IResponse<IPagedResult<AppVersionListItem>>>('/App/getVersionPage', {
    method: 'POST',
    body: params,
  })
}

export function saveAppVersionApi(params: {
  id: IdLike
  clientAppId: IdLike
  versionCode: number
  version: string
  updateRemark?: string
  downloadUrl?: string
  updateType: number
  status: number
}) {
  return apiFetch<IResponse<IdLike>>('/App/saveVersion', {
    method: 'POST',
    body: params,
  })
}

export function deleteAppVersionApi(params: { clientAppId: IdLike, id: IdLike }) {
  return apiFetch<IResponse<unknown>>('/App/deleteVersion', {
    method: 'POST',
    body: params,
  })
}
