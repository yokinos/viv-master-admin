import type { IPagedResult, IResponse } from '@/services/types/response.type'

import { apiFetch } from '@/lib/api-client'

export interface LoginUserInfo {
  userId?: string | number
  userName?: string
  avatarUrl?: string | null
  isSuperAdmin?: boolean
  phone?: string | null
  nickname?: string | null
  userType?: number
}

export interface LoginSubjectInfo {
  subjectId?: string | number
  subjectName?: string | null
  subjectCode?: string | null
}

export interface VueRouteMeta {
  title?: string | null
  icon?: string | null
  hidden?: boolean | null
  orderNo?: number | null
}

export interface VueRouteItem {
  path?: string | null
  name?: string | null
  component?: string | null
  redirect?: string | null
  meta?: VueRouteMeta | null
  children?: VueRouteItem[] | null
}

export interface ButtonItem {
  id?: string | number
  menuId?: string | number
  name?: string | null
  bitIndex?: number
  actionCode?: string | null
}

export interface ButtonAuthItem {
  menuId?: string | number
  buttons?: ButtonItem[]
}

export interface LoginDataOutput {
  user?: LoginUserInfo | null
  subjectInfo?: LoginSubjectInfo | null
  routes?: VueRouteItem[] | null
  buttonList?: ButtonAuthItem[]
}

export interface StaffListItem {
  id: string | number
  name: string
  nickName?: string | null
  phone?: string | null
  isSuperAdmin: boolean
  status: number
  roleNames: string[]
}

export interface RoleListItem {
  id: string | number
  name: string
  roleCode: string
  remark?: string | null
  status: number
  appCount: number
}

export interface StaffRolesOutput {
  roleIds: Array<string | number>
}

export interface RoleMenuOption {
  id: string | number
  parentId: string | number
  title: string
  bitIndex: number
  status: number
}

export interface RoleActionOption {
  id: string | number
  menuId: string | number
  name: string
  bitIndex: number
  status: number
}

export interface RoleAppGrant {
  clientAppId: string | number
  name: string
  appKey: string
  included: boolean
  menuBitIndexes: number[]
  actionBitIndexes: number[]
  menus: RoleMenuOption[]
  actions: RoleActionOption[]
}

export interface RoleGrantsOutput {
  roleId: string | number
  name: string
  roleCode: string
  apps: RoleAppGrant[]
}

export function getLoginDataApi() {
  return apiFetch<IResponse<LoginDataOutput>>('/User/getLoginData', {
    method: 'POST',
    body: {},
  })
}

export function getStaffPageApi(params: { pageIndex: number, pageSize: number, keyword?: string }) {
  return apiFetch<IResponse<IPagedResult<StaffListItem>>>('/User/getStaffPage', {
    method: 'POST',
    body: params,
  })
}

export function saveStaffApi(params: {
  id: number | string
  name: string
  nickName?: string
  phone: string
  password?: string
  status: number
}) {
  return apiFetch<IResponse<string | number>>('/User/saveStaff', {
    method: 'POST',
    body: params,
  })
}

export function getStaffRolesApi(id: number | string) {
  return apiFetch<IResponse<StaffRolesOutput>>('/User/getStaffRoles', {
    method: 'POST',
    body: { id },
  })
}

export function saveStaffRolesApi(params: { userId: number | string, roleIds: Array<number | string> }) {
  return apiFetch<IResponse<unknown>>('/User/saveStaffRoles', {
    method: 'POST',
    body: params,
  })
}

export function getRolePageApi(params: { pageIndex: number, pageSize: number, keyword?: string }) {
  return apiFetch<IResponse<IPagedResult<RoleListItem>>>('/User/getRolePage', {
    method: 'POST',
    body: params,
  })
}

export function saveRoleApi(params: {
  id: number | string
  name: string
  roleCode: string
  remark?: string
  status: number
}) {
  return apiFetch<IResponse<string | number>>('/User/saveRole', {
    method: 'POST',
    body: params,
  })
}

export function getRoleGrantsApi(id: number | string) {
  return apiFetch<IResponse<RoleGrantsOutput>>('/User/getRoleGrants', {
    method: 'POST',
    body: { id },
  })
}

export function saveRoleGrantsApi(params: {
  roleId: number | string
  apps: Array<{
    clientAppId: number | string
    menuBitIndexes: number[]
    actionBitIndexes: number[]
  }>
}) {
  return apiFetch<IResponse<unknown>>('/User/saveRoleGrants', {
    method: 'POST',
    body: params,
  })
}
