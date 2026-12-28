import { getLoginDataApi } from '@/services/api/viv.user.api'
import { useAuthStore } from '@/stores/auth'

let pending: Promise<void> | null = null

export async function ensureLoginData() {
  const authStore = useAuthStore()
  if (!authStore.isLogin || authStore.loginData)
    return

  if (!pending) {
    pending = loadLoginData().finally(() => {
      pending = null
    })
  }

  await pending
}

async function loadLoginData() {
  const authStore = useAuthStore()
  try {
    const response = await getLoginDataApi()
    authStore.setLoginData(response.data ?? null)
  }
  catch {
    authStore.setLoginData(null)
  }
}
