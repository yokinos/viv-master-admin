import type { Router } from 'vue-router'

import { LOGIN_PATH } from '@/constants/app'
import pinia from '@/plugins/pinia/setup'
import { ensureLoginData } from '@/services/session'
import { useAuthStore } from '@/stores/auth'

function isAuthPath(path: string) {
  return path === '/auth' || path.startsWith('/auth/')
}

function isPublicPath(path: string) {
  return isAuthPath(path) || path === '/errors' || path.startsWith('/errors/')
}

export function setupAuthGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    const authStore = useAuthStore(pinia)
    const isLogin = authStore.isLogin

    const isAuthPage = isAuthPath(to.path)
    const isFromAuthPage = isAuthPath(from.path)

    if (isLogin && isAuthPage) {
      if (from.path && from.path !== to.path && !isFromAuthPage)
        return from

      return { path: '/' }
    }

    if (!isLogin && !isPublicPath(to.path)) {
      return {
        name: LOGIN_PATH,
        query: { redirect: to.fullPath },
      }
    }

    if (isLogin && !isPublicPath(to.path))
      await ensureLoginData()
  })
}
