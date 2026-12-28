import { computed } from 'vue'

import { useAuthStore } from '@/stores/auth'
import { hasAction } from '@/utils/permission'

export function usePermission() {
  const authStore = useAuthStore()
  const isSuperAdmin = computed(() => Boolean(authStore.loginData?.user?.isSuperAdmin))

  function can(actionCode: string) {
    if (isSuperAdmin.value)
      return true
    return hasAction(authStore.loginData?.buttonList, actionCode)
  }

  return {
    isSuperAdmin,
    can,
  }
}
