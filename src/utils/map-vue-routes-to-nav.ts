import {
  BoxesIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UsersIcon,
} from '@lucide/vue'

import type { NavGroup, NavItem } from '@/components/app-sidebar/types'
import type { VueRouteItem } from '@/services/api/viv.user.api'

function resolveIcon(icon?: string | null) {
  switch (icon) {
    case 'app':
      return BoxesIcon
    case 'setting':
      return SettingsIcon
    case 'user':
      return UsersIcon
    default:
      return LayoutDashboardIcon
  }
}

function visibleChildren(route: VueRouteItem) {
  return (route.children ?? []).filter(child => !child.meta?.hidden)
}

function isDirectory(route: VueRouteItem) {
  return !route.component || route.component === 'LAYOUT'
}

function toNavItem(route: VueRouteItem): NavItem | null {
  const title = route.meta?.title || route.name || route.path || ''
  if (!title)
    return null

  // 页面上的子路由是页内 tab，不进侧边栏；只有目录节点才展开 children。
  if (isDirectory(route)) {
    const children = visibleChildren(route)
      .map(toNavItem)
      .filter((item): item is NavItem => item !== null)

    if (children.length > 0) {
      return {
        title,
        icon: resolveIcon(route.meta?.icon),
        items: children,
      }
    }
  }

  if (!route.path)
    return null

  return {
    title,
    icon: resolveIcon(route.meta?.icon),
    url: route.path,
  }
}

export function mapVueRoutesToNav(routes: VueRouteItem[] | null | undefined): NavGroup[] {
  const items = (routes ?? [])
    .filter(route => !route.meta?.hidden)
    .map(toNavItem)
    .filter((item): item is NavItem => item !== null)

  if (items.length === 0)
    return []

  return [{ title: 'nav.groups.general', items }]
}

export function firstNavPath(groups: NavGroup[]): string | undefined {
  for (const group of groups) {
    for (const item of group.items) {
      if ('url' in item && item.url)
        return item.url
      if ('items' in item && item.items) {
        const nested = firstNavPath([{ title: item.title, items: item.items as NavItem[] }])
        if (nested)
          return nested
      }
    }
  }
}
