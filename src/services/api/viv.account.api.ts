import type { IResponse } from '@/services/types/response.type'

import { USER_TYPE_MASTER } from '@/constants/api'
import { APP_KEY } from '@/constants/app-config'
import { apiFetch } from '@/lib/api-client'

/**
 * 后端 LoginOutput（long 字段会被序列化为字符串）。
 */
export interface LoginOutput {
  accessToken?: string | null
  refreshToken?: string | null
  accessTokenExpires?: string | null
  refreshTokenExpires?: string | null
  name?: string | null
  nickName?: string | null
  userId?: string | number | null
  phone?: string | null
  avatarUrl?: string | null
  /** 后端未返回时保留扩展位；当前登录响应里没有该字段 */
  userName?: string | null
}

export interface LoginParams {
  userName: string
  password: string
  subjectCode?: string
}

export function loginApi(params: LoginParams) {
  return apiFetch<IResponse<LoginOutput>>('/Account/login', {
    method: 'POST',
    body: {
      appKey: APP_KEY,
      userName: params.userName,
      password: params.password,
      userType: USER_TYPE_MASTER,
      subjectCode: params.subjectCode,
    },
  })
}

export function refreshTokenApi(params: {
  appKey: string
  userId: number | string
  userType: number
  refreshToken: string
}) {
  return apiFetch<IResponse<LoginOutput>>('/Account/refreshToken', {
    method: 'POST',
    body: { ...params },
  })
}

export function logoutApi(userType = USER_TYPE_MASTER) {
  return apiFetch<IResponse<unknown>>('/Account/logout', {
    method: 'POST',
    body: { userType },
  })
}
