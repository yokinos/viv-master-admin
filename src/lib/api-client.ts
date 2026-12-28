/**
 * ofetch: https://github.com/unjs/ofetch
 */
import type { FetchOptions } from 'ofetch'

import { ofetch } from 'ofetch'
import { toast } from 'vue-sonner'

import type { LoginOutput } from '@/services/api/viv.account.api'
import type { IResponse } from '@/services/types/response.type'

import { API_VERSION, API_VERSION_HEADER, isAuthErrorCode, isSuccessCode } from '@/constants/api'
import { LOGIN_PATH } from '@/constants/app'
import { API_BASE_URL, API_TIMEOUT, APP_KEY } from '@/constants/app-config'
import pinia from '@/plugins/pinia/setup'
import { useAuthStore } from '@/stores/auth'

/**
 * 后端业务错误（HTTP 200 + 非 2xx 信封 code）。
 */
export class ApiError extends Error {
  readonly code: number
  readonly traceId?: string
  readonly payload?: unknown

  constructor(response: IResponse<unknown>) {
    super(response.message || 'Request failed')
    this.name = 'ApiError'
    this.code = response.code
    this.traceId = response.traceId
    this.payload = response
  }
}

function isEnvelope(value: unknown): value is IResponse<unknown> {
  return typeof value === 'object'
    && value !== null
    && typeof (value as { code?: unknown }).code === 'number'
    && typeof (value as { message?: unknown }).message === 'string'
}

function isAuthEndpoint(request: string) {
  return request.includes('/Account/login') || request.includes('/Account/refreshToken')
}

/**
 * Clear the session and send the user back to sign-in.
 * Router import is lazy to avoid a cycle (router -> guard -> stores -> services -> api-client).
 */
async function handleUnauthorized() {
  const authStore = useAuthStore(pinia)
  if (!authStore.isLogin)
    return

  authStore.clearSession()
  toast.error('Your session has expired, please sign in again.')
  const { default: router } = await import('@/router')
  await router.push({ path: LOGIN_PATH })
}

const rawFetch = ofetch.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT ?? 5000,

  onRequest({ options }) {
    const authStore = useAuthStore(pinia)
    const headers = new Headers(options.headers as HeadersInit | undefined)
    headers.set(API_VERSION_HEADER, String(API_VERSION))
    if (authStore.accessToken)
      headers.set('Authorization', `Bearer ${authStore.accessToken}`)
    options.headers = headers
  },

  async onResponseError({ response }) {
    if (response.status === 401)
      await handleUnauthorized()
  },
})

let refreshPromise: Promise<boolean> | null = null

async function doRefreshSession(): Promise<boolean> {
  const authStore = useAuthStore(pinia)
  if (!authStore.refreshToken || !authStore.userId)
    return false

  const numericUserId = Number(authStore.userId)
  const userId = Number.isNaN(numericUserId) ? authStore.userId : numericUserId

  try {
    const response = await rawFetch<IResponse<LoginOutput>>('/Account/refreshToken', {
      method: 'POST',
      body: {
        appKey: authStore.appKey || APP_KEY,
        userId,
        userType: authStore.userType,
        refreshToken: authStore.refreshToken,
      },
    })

    if (!isEnvelope(response) || !isSuccessCode(response.code) || !response.data?.accessToken)
      return false

    authStore.setSession(response.data)
    return true
  }
  catch {
    return false
  }
}

/**
 * 单飞刷新：并发请求同时遇到鉴权失败时只发一次 refreshToken。
 */
function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = doRefreshSession().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

async function requestWithAuth<T>(request: string, options: FetchOptions<'json'>): Promise<T> {
  const response = await rawFetch<T>(request, options)

  if (!isEnvelope(response))
    return response

  if (isSuccessCode(response.code))
    return response

  if (isAuthErrorCode(response.code)) {
    if (!isAuthEndpoint(request) && await refreshSession()) {
      const retried = await rawFetch<T>(request, options)
      if (!isEnvelope(retried))
        return retried
      if (isSuccessCode(retried.code))
        return retried
      if (isAuthErrorCode(retried.code))
        await handleUnauthorized()
      throw new ApiError(retried)
    }

    if (!isAuthEndpoint(request))
      await handleUnauthorized()
  }

  throw new ApiError(response)
}

export async function apiFetch<T = unknown>(
  request: string,
  options: FetchOptions<'json'> = {},
): Promise<T> {
  return await requestWithAuth<T>(request, options)
}
