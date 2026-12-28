import type { App } from 'vue'

import { MutationCache, QueryCache, QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { FetchError } from 'ofetch'
import { toast } from 'vue-sonner'

import { isAuthErrorCode } from '@/constants/api'
import { ApiError } from '@/lib/api-client'

function handleError(error: Error) {
  if (error instanceof FetchError && error.status === 401)
    return

  if (error instanceof ApiError) {
    if (isAuthErrorCode(error.code))
      return
    toast.error(error.message || 'Request failed')
    return
  }

  const message = error instanceof FetchError ? error.data?.message || error.statusText : error.message
  toast.error(typeof message === 'string' && message ? message : 'Request failed')
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
    },
  },
})

export function setupTanstackVueQuery(app: App) {
  app.use(VueQueryPlugin, {
    queryClient,
  })
}
