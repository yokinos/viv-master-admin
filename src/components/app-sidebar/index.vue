<script setup lang="ts">
import { CommandIcon } from '@lucide/vue'
import { storeToRefs } from 'pinia'

import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '@/components/ui/sidebar'
import { useAdminNav } from '@/composables/use-admin-nav'
import { useSidebarConfigStore } from '@/stores/sidebar-config'

import NavFooter from './nav-footer.vue'
import NavTeam from './nav-team.vue'
import TeamSwitcher from './team-switcher.vue'

const { asideVariant, userMenuPosition } = storeToRefs(useSidebarConfigStore())
const { navMain, user } = useAdminNav()

const teams = [
  {
    name: 'Viv',
    logo: CommandIcon,
    plan: 'sidebar.plans.enterprise',
  },
]
</script>

<template>
  <Sidebar :variant="asideVariant" collapsible="icon" class="z-50">
    <SidebarHeader class="border-b h-14 py-1 group-data-[collapsible=icon]:justify-center">
      <TeamSwitcher :teams="teams" />
    </SidebarHeader>

    <SidebarContent>
      <NavTeam :nav-main="navMain" />
    </SidebarContent>

    <SidebarFooter
      v-if="userMenuPosition === 'sidebar'"
      class="border-t h-14 py-1 group-data-[collapsible=icon]:justify-center"
    >
      <NavFooter :user="user" />
    </SidebarFooter>

    <SidebarRail />
  </Sidebar>
</template>
