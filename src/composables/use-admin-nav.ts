import { LayoutDashboardIcon } from '@lucide/vue'
import { computed } from 'vue'

import type { NavGroup, NavItem, User } from '@/components/app-sidebar/types'

import { HOME_PATH } from '@/constants/app'
import { useAuthStore } from '@/stores/auth'
import { mapVueRoutesToNav } from '@/utils/map-vue-routes-to-nav'

const dashboardItem: NavItem = {
  title: 'nav.dashboard',
  url: HOME_PATH,
  icon: LayoutDashboardIcon,
}

function withDashboard(groups: NavGroup[]): NavGroup[] {
  if (groups.length === 0) {
    return [{
      title: 'nav.groups.general',
      items: [dashboardItem],
    }]
  }

  const [first, ...rest] = groups
  return [{
    ...first,
    items: [dashboardItem, ...first.items],
  }, ...rest]
}

export function useAdminNav() {
  const authStore = useAuthStore()

  const navMain = computed(() => withDashboard(mapVueRoutesToNav(authStore.loginData?.routes)))
  const homePath = computed(() => HOME_PATH)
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
