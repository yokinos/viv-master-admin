<script setup lang="ts">
import type { PaginationState, Updater } from '@tanstack/vue-table'

import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, h, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { DataTableColumnDef } from '@/components/data-table'
import type { AppMenuRow } from '@/services/api/viv.app.api'

import { DataTable } from '@/components/data-table'
import ListSearchBar from '@/components/list-search-bar.vue'
import { Button } from '@/components/ui/button'
import { useListSearch } from '@/composables/use-list-search'
import { deleteMenuApi, getMenuPageApi } from '@/services/api/viv.app.api'
import { toastAdminError } from '@/utils/admin'

import AppMenuChildrenDialog from './app-menu-children-dialog.vue'
import AppMenuFormDialog from './app-menu-form-dialog.vue'

const props = defineProps<{ appId: string }>()

const { t } = useI18n()
const queryClient = useQueryClient()
const pagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 10 })
const { keywordInput, keyword, search, reset } = useListSearch(pagination)
const formOpen = shallowRef(false)
const childrenOpen = shallowRef(false)
const editingMenu = shallowRef<AppMenuRow | null>(null)
const childrenMenu = shallowRef<AppMenuRow | null>(null)

const menuQuery = useQuery({
  queryKey: computed(() => ['app-menu-page', props.appId, pagination.value, keyword.value]),
  queryFn: () => getMenuPageApi({
    clientAppId: props.appId,
    pageIndex: pagination.value.pageIndex + 1,
    pageSize: pagination.value.pageSize,
    keyword: keyword.value || undefined,
  }),
})

const rows = computed(() => menuQuery.data.value?.data.items ?? [])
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

function openChildren(row: AppMenuRow) {
  childrenMenu.value = row
  childrenOpen.value = true
}

async function removeMenu(row: AppMenuRow) {
  if (row.childCount > 0) {
    toast.error(t('clientApp.menu.hasChildren'))
    return
  }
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
  if (!childrenMenu.value)
    return
  childrenMenu.value = items.find(row => String(row.id) === String(childrenMenu.value?.id)) ?? childrenMenu.value
})

const columns = computed<DataTableColumnDef<AppMenuRow>[]>(() => [
  { accessorKey: 'title', header: t('clientApp.menu.title') },
  { accessorKey: 'parentTitle', header: t('clientApp.menu.parent') },
  {
    accessorKey: 'type',
    header: t('clientApp.menu.type'),
    cell: ({ row }) => row.original.type === 0 ? t('clientApp.menu.directory') : t('clientApp.menu.page'),
  },
  { accessorKey: 'menuCode', header: t('clientApp.menu.code') },
  { accessorKey: 'sort', header: t('clientApp.menu.sort') },
  {
    accessorKey: 'status',
    header: t('clientApp.menu.status'),
    cell: ({ row }) => row.original.status === 0 ? t('admin.enabled') : t('admin.disabled'),
  },
  {
    id: 'actions',
    header: t('common.actions'),
    cell: ({ row }) => h('div', { class: 'flex flex-wrap gap-2' }, [
      h(Button, { size: 'sm', variant: 'outline', onClick: () => openEdit(row.original) }, () => t('common.edit')),
      row.original.type === 1
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openChildren(row.original) }, () => t('clientApp.menu.subPages'))
        : null,
      h(Button, { size: 'sm', variant: 'outline', onClick: () => removeMenu(row.original) }, () => t('common.delete')),
    ]),
  },
])
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between gap-2">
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
  <AppMenuChildrenDialog
    v-model:open="childrenOpen"
    :app-id="appId"
    :menu="childrenMenu"
    @changed="refresh"
  />
</template>
