<script setup lang="ts">
import type { PaginationState, Updater } from '@tanstack/vue-table'

import { FileIcon, FolderIcon } from '@lucide/vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, h, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { DataTableColumnDef } from '@/components/data-table'
import type { AppMenuRow } from '@/services/api/viv.app.api'
import type { MenuTreeRow } from '@/utils/menu-tree'

import AdminDeleteConfirm from '@/components/admin-delete-confirm.vue'
import { DataTable } from '@/components/data-table'
import ListSearchBar from '@/components/list-search-bar.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useListSearch } from '@/composables/use-list-search'
import { deleteMenuApi, getMenuPageApi } from '@/services/api/viv.app.api'
import { toastAdminError } from '@/utils/admin'
import { flattenMenuTree } from '@/utils/menu-tree'

import AppMenuActionsDrawer from './app-menu-actions-drawer.vue'
import AppMenuFormDialog from './app-menu-form-dialog.vue'
import AppMenuSubPagesDrawer from './app-menu-sub-pages-drawer.vue'

const props = defineProps<{ appId: string }>()

const { t } = useI18n()
const queryClient = useQueryClient()
const pagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 50 })
const { keywordInput, keyword, search, reset } = useListSearch(pagination)
const formOpen = shallowRef(false)
const subPagesOpen = shallowRef(false)
const actionsOpen = shallowRef(false)
const editingMenu = shallowRef<AppMenuRow | null>(null)
const activeMenu = shallowRef<AppMenuRow | null>(null)
const deleteOpen = shallowRef(false)
const deletingMenu = shallowRef<AppMenuRow | null>(null)

const menuQuery = useQuery({
  queryKey: computed(() => ['app-menu-page', props.appId, pagination.value, keyword.value]),
  queryFn: () => getMenuPageApi({
    clientAppId: props.appId,
    pageIndex: pagination.value.pageIndex + 1,
    pageSize: pagination.value.pageSize,
    keyword: keyword.value || undefined,
  }),
})

const rows = computed(() => flattenMenuTree(menuQuery.data.value?.data.items ?? []))
const total = computed(() => Number(menuQuery.data.value?.data.totalCount ?? 0))

function onPageChange(updater: Updater<PaginationState>) {
  pagination.value = typeof updater === 'function' ? updater(pagination.value) : updater
}

async function refresh() {
  await queryClient.invalidateQueries({ queryKey: ['app-menu-page'] })
  await queryClient.invalidateQueries({ queryKey: ['app-menu-options'] })
}

function openCreate() {
  editingMenu.value = null
  formOpen.value = true
}

function openEdit(row: AppMenuRow) {
  editingMenu.value = row
  formOpen.value = true
}

function openSubPages(row: AppMenuRow) {
  activeMenu.value = row
  subPagesOpen.value = true
}

function openActions(row: AppMenuRow) {
  activeMenu.value = row
  actionsOpen.value = true
}

function askRemoveMenu(row: AppMenuRow) {
  if (row.childCount > 0) {
    toast.error(t('clientApp.menu.hasChildren'))
    return
  }
  deletingMenu.value = row
  deleteOpen.value = true
}

async function removeMenu() {
  const row = deletingMenu.value
  if (!row)
    return
  deletingMenu.value = null
  try {
    await deleteMenuApi({ clientAppId: props.appId, id: row.id })
    toast.success(t('admin.deleteSuccess'))
    await refresh()
  }
  catch (error) {
    toast.error(toastAdminError(error))
  }
}

watch(rows, (items) => {
  if (!activeMenu.value)
    return
  activeMenu.value = items.find(row => String(row.id) === String(activeMenu.value?.id)) ?? activeMenu.value
})

const columns = computed<DataTableColumnDef<MenuTreeRow>[]>(() => [
  {
    accessorKey: 'title',
    header: t('clientApp.menu.title'),
    cell: ({ row }) => h('div', {
      class: 'flex min-w-48 items-center gap-2',
      style: { paddingLeft: `${row.original.depth * 20}px` },
    }, [
      row.original.depth > 0
        ? h('span', { class: 'text-muted-foreground' }, '└')
        : null,
      row.original.type === 0
        ? h(FolderIcon, { class: 'size-4 shrink-0 text-amber-600' })
        : h(FileIcon, { class: 'size-4 shrink-0 text-muted-foreground' }),
      h('span', { class: row.original.depth === 0 ? 'font-medium' : '' }, row.original.title),
      !row.original.isVisible
        ? h(Badge, { variant: 'outline' }, () => t('clientApp.menu.hidden'))
        : null,
    ]),
  },
  {
    accessorKey: 'type',
    header: t('clientApp.menu.type'),
    cell: ({ row }) => h(Badge, { variant: row.original.type === 0 ? 'secondary' : 'outline' }, () =>
      row.original.type === 0 ? t('clientApp.menu.directory') : t('clientApp.menu.page')),
  },
  {
    accessorKey: 'menuCode',
    header: t('clientApp.menu.code'),
    cell: ({ row }) => row.original.menuCode || '-',
  },
  { accessorKey: 'sort', header: t('clientApp.menu.sort') },
  {
    accessorKey: 'status',
    header: t('clientApp.menu.status'),
    cell: ({ row }) => h(Badge, { variant: row.original.status === 0 ? 'secondary' : 'outline' }, () =>
      row.original.status === 0 ? t('admin.enabled') : t('admin.disabled')),
  },
  {
    id: 'actions',
    header: t('common.actions'),
    cell: ({ row }) => h('div', { class: 'flex flex-wrap gap-2' }, [
      h(Button, { size: 'sm', variant: 'outline', onClick: () => openEdit(row.original) }, () => t('common.edit')),
      row.original.type === 1
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openSubPages(row.original) }, () =>
            `${t('clientApp.menu.subPages')} (${row.original.subPages?.length ?? 0})`)
        : null,
      row.original.type === 1
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openActions(row.original) }, () =>
            `${t('clientApp.menu.actions')} (${row.original.actions?.length ?? 0})`)
        : null,
      h(Button, { size: 'sm', variant: 'outline', onClick: () => askRemoveMenu(row.original) }, () => t('common.delete')),
    ]),
  },
])
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 p-3">
      <ListSearchBar
        v-model="keywordInput"
        :placeholder="t('clientApp.menu.search')"
        @search="search"
        @reset="reset"
      />
      <Button @click="openCreate">
        {{ t('clientApp.menu.create') }}
      </Button>
    </div>
    <DataTable
      :loading="menuQuery.isFetching.value"
      :data="rows"
      :columns="columns"
      :server-pagination="{
        state: pagination,
        rowCount: total,
        onChange: onPageChange,
      }"
    />
  </div>

  <AppMenuFormDialog
    v-model:open="formOpen"
    :app-id="appId"
    :menu="editingMenu"
    @saved="refresh"
  />
  <AppMenuSubPagesDrawer
    v-model:open="subPagesOpen"
    :app-id="appId"
    :menu="activeMenu"
    @changed="refresh"
  />
  <AppMenuActionsDrawer
    v-model:open="actionsOpen"
    :app-id="appId"
    :menu="activeMenu"
    @changed="refresh"
  />
  <AdminDeleteConfirm v-model:open="deleteOpen" @confirm="removeMenu" />
</template>
