import { useQueryClient } from '@tanstack/vue-query'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from 'vue'

import type { IResponse } from '@/services/types/response.type'

import { apiFetch } from '@/lib/api-client'
import pinia from '@/plugins/pinia/setup'
import { setupTanstackVueQuery } from '@/plugins/tanstack-vue-query/setup'
import { useAuthStore } from '@/stores/auth'

const { fetchMock, notify, push } = vi.hoisted(() => {
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  return { fetchMock, notify: vi.fn(), push: vi.fn() }
})

vi.mock('vue-sonner', () => ({ toast: { error: notify } }))
vi.mock('@/router', () => ({ default: { push } }))
vi.mock('@/constants/app-config', () => ({ API_BASE_URL: 'https://example.test/api', API_TIMEOUT: 5000, APP_KEY: 'viv-rootadmin-app' }))
vi.mock('@/plugins/pinia/setup', async () => {
  const { createPinia } = await import('pinia')
  return { default: createPinia() }
})

const app = createApp({})
setupTanstackVueQuery(app)
const queryClient = app.runWithContext(() => useQueryClient())
const authStore = useAuthStore(pinia)

function respondJson(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function respond(status: number) {
  return new Response(JSON.stringify({ message: 'Service unavailable' }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function fetchQuery() {
  return queryClient.fetchQuery({
    queryKey: ['tasks'],
    queryFn: () => apiFetch('/tasks'),
    retry: 1,
    retryDelay: 0,
  })
}

describe('aPI error handling', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    authStore.setSession({ accessToken: 'access-token', refreshToken: 'refresh-token', userId: '1' })
  })

  afterEach(() => {
    queryClient.clear()
  })

  afterAll(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    [503, 200],
    [503, 503, 200],
  ])('does not notify when retries recover (%j)', async (...statuses) => {
    fetchMock.mockImplementation(() => respond(statuses.shift()!))

    await expect(fetchQuery()).resolves.toBeDefined()
    expect(notify).not.toHaveBeenCalled()
  })

  it('notifies once after both fetch and query retries are exhausted', async () => {
    fetchMock.mockImplementation(() => {
      expect(notify).not.toHaveBeenCalled()
      return respond(503)
    })

    await expect(fetchQuery()).rejects.toMatchObject({ status: 503 })
    expect(fetchMock).toHaveBeenCalledTimes(4)
    expect(notify).toHaveBeenCalledExactlyOnceWith('Service unavailable')
  })

  it('notifies once after mutation retries are exhausted', async () => {
    fetchMock.mockImplementation(() => respond(503))
    const mutation = queryClient.getMutationCache().build(queryClient, {
      mutationFn: () => apiFetch('/tasks', { method: 'post' }),
      retry: 1,
      retryDelay: 0,
    })

    await expect(mutation.execute(undefined)).rejects.toMatchObject({ status: 503 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(notify).toHaveBeenCalledExactlyOnceWith('Service unavailable')
  })

  it('handles concurrent and later 401 responses only once per login', async () => {
    fetchMock.mockImplementation(() => respond(401))

    const results = await Promise.allSettled([fetchQuery(), apiFetch('/tasks/1')])
    expect(results.every(result => result.status === 'rejected')).toBe(true)
    expect(authStore.isLogin).toBe(false)
    expect(notify).toHaveBeenCalledExactlyOnceWith('Your session has expired, please sign in again.')
    expect(push).toHaveBeenCalledExactlyOnceWith({ path: '/auth/sign-in-2' })

    await expect(apiFetch('/tasks/2')).rejects.toMatchObject({ status: 401 })
    expect(push).toHaveBeenCalledTimes(1)
    expect(notify).toHaveBeenCalledTimes(1)

    authStore.setSession({ accessToken: 'access-token', refreshToken: 'refresh-token', userId: '1' })
    await expect(apiFetch('/tasks/3')).rejects.toMatchObject({ status: 401 })
    expect(authStore.isLogin).toBe(false)
    expect(push).toHaveBeenCalledTimes(2)
    expect(notify).toHaveBeenCalledTimes(2)
  })

  it('sends the api version in the x-viv-version header', async () => {
    let init: RequestInit | undefined
    fetchMock.mockImplementation((_input: RequestInfo | URL, requestInit?: RequestInit) => {
      init = requestInit
      return respondJson({ traceId: 't-0', code: 200, message: 'ok', data: null })
    })

    await apiFetch('/User/getLoginData', { method: 'POST', body: {} })

    expect(new Headers(init?.headers).get('x-viv-version')).toBe('1000')
  })

  it('returns the successful backend envelope as-is', async () => {
    const envelope = { traceId: 't-1', code: 200, message: 'ok', data: { id: '1' } }
    fetchMock.mockResolvedValue(respondJson(envelope))

    await expect(apiFetch('/User/getLoginData', { method: 'POST' })).resolves.toEqual(envelope)
  })

  it('throws ApiError with the backend business message without notifying', async () => {
    fetchMock.mockResolvedValue(respondJson({ traceId: 't-2', code: -200, message: '用户名或密码错误', data: null }))

    await expect(apiFetch('/Account/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      name: 'ApiError',
      code: -200,
      message: '用户名或密码错误',
    })
    expect(notify).not.toHaveBeenCalled()
  })

  it('refreshes the token once on an auth envelope code and retries with the new token', async () => {
    const requests: Array<{ url: string, init?: RequestInit }> = []
    fetchMock.mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      requests.push({ url, init })

      if (url.includes('/Account/refreshToken')) {
        return respondJson({
          traceId: 't-3',
          code: 200,
          message: '刷新成功',
          data: { accessToken: 'new-access', refreshToken: 'new-refresh', userId: '1', name: 'Admin' },
        })
      }

      const authorization = new Headers(init?.headers).get('Authorization')
      if (authorization === 'Bearer new-access')
        return respondJson({ traceId: 't-4', code: 200, message: 'ok', data: { ok: true } })

      return respondJson({ traceId: 't-5', code: -400, message: 'Token为空，请登录后操作', data: null })
    })

    const result = await apiFetch<IResponse<{ ok: boolean }>>('/User/getLoginData', { method: 'POST', body: {} })

    expect(result.data).toEqual({ ok: true })
    expect(requests.filter(request => request.url.includes('/Account/refreshToken'))).toHaveLength(1)
    expect(authStore.accessToken).toBe('new-access')
    expect(authStore.refreshToken).toBe('new-refresh')
    expect(notify).not.toHaveBeenCalled()
  })

  it('clears the session when refresh fails after an auth envelope code', async () => {
    fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('/Account/refreshToken'))
        return respondJson({ code: -200, message: '刷新令牌已过期', data: null })
      return respondJson({ code: -401, message: 'Token异常', data: null })
    })

    await expect(apiFetch('/User/getLoginData', { method: 'POST' })).rejects.toMatchObject({ name: 'ApiError', code: -401 })
    expect(authStore.isLogin).toBe(false)
    expect(notify).toHaveBeenCalledExactlyOnceWith('Your session has expired, please sign in again.')
    expect(push).toHaveBeenCalledExactlyOnceWith({ path: '/auth/sign-in-2' })
  })
})
