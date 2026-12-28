import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { LOGIN_PATH } from '@/constants/app'
import { loginApi, logoutApi } from '@/services/api/viv.account.api'
import { getLoginDataApi } from '@/services/api/viv.user.api'
import { useAuthStore } from '@/stores/auth'

export function useAuth() {
  const router = useRouter()

  const authStore = useAuthStore()
  const { isLogin } = storeToRefs(authStore)
  const loading = ref(false)
  const errorMessage = ref('')

  async function loadLoginData() {
    try {
      const response = await getLoginDataApi()
      authStore.setLoginData(response.data ?? null)
    }
    catch {
      // 登录数据拉取失败不阻断登录流程
      authStore.setLoginData(null)
    }
  }

  async function login(userName: string, password: string) {
    if (loading.value)
      return false

    loading.value = true
    errorMessage.value = ''
    try {
      const response = await loginApi({ userName, password })
      if (!response.data?.accessToken) {
        errorMessage.value = response.message || 'Login failed'
        return false
      }

      authStore.setSession(response.data, userName)
      await loadLoginData()

      const redirect = router.currentRoute.value.query.redirect
      const safeRedirect = typeof redirect === 'string'
        && redirect.startsWith('/')
        && !redirect.startsWith('//')
        && !redirect.startsWith('/auth/')

      await router.push(safeRedirect ? redirect : { path: '/' })
      return true
    }
    catch (error) {
      errorMessage.value = error instanceof Error && error.message ? error.message : 'Login failed'
      return false
    }
    finally {
      loading.value = false
    }
  }

  async function logout() {
    try {
      if (authStore.isLogin)
        await logoutApi(authStore.userType)
    }
    catch {
      // 退出接口失败也清理本地会话
    }
    finally {
      authStore.clearSession()
      await router.push({ path: LOGIN_PATH })
    }
  }

  function toHome() {
    router.push({ path: '/' })
  }

  return {
    isLogin,
    loading,
    errorMessage,
    login,
    logout,
    toHome,
  }
}
