import { computed } from 'vue'

import type { User } from '@/components/app-sidebar/types'

import { useAuthStore } from '@/stores/auth'
import { firstNavPath, mapVueRoutesToNav } from '@/utils/map-vue-routes-to-nav'

export function useAdminNav() {
  const authStore = useAuthStore()

  const navMain = computed(() => mapVueRoutesToNav(authStore.loginData?.routes))
  const homePath = computed(() => firstNavPath(navMain.value) ?? '/system/staff')
  const user = computed<User>(() => ({
    name: authStore.nickName || authStore.name || authStore.userName || 'Admin',
    email: authStore.phone || authStore.userName || '',
    avatar: authStore.avatarUrl || '',
  }))

  return {
    navMain,
    homePath,
    user,
  }
}
