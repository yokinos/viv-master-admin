<script setup lang="ts">
import type { PaginationState, Updater } from '@tanstack/vue-table'

import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, h, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { DataTableColumnDef } from '@/components/data-table'
import type { AppVersionListItem } from '@/services/api/viv.app.api'

import AdminDeleteConfirm from '@/components/admin-delete-confirm.vue'
import { DataTable } from '@/components/data-table'
import ListSearchBar from '@/components/list-search-bar.vue'
import { Button } from '@/components/ui/button'
import { useListSearch } from '@/composables/use-list-search'
import { deleteAppVersionApi, getAppVersionPageApi } from '@/services/api/viv.app.api'
import { toastAdminError } from '@/utils/admin'

import AppVersionFormDialog from './app-version-form-dialog.vue'

const props = defineProps<{ appId: string }>()

const { t } = useI18n()
const queryClient = useQueryClient()
const pagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 10 })
const { keywordInput, keyword, search, reset } = useListSearch(pagination)
const formOpen = shallowRef(false)
const editing = shallowRef<AppVersionListItem | null>(null)
const deleteOpen = shallowRef(false)
const deleting = shallowRef<AppVersionListItem | null>(null)

const versionQuery = useQuery({
  queryKey: computed(() => ['app-version-page', props.appId, pagination.value, keyword.value]),
  queryFn: () => getAppVersionPageApi({
    clientAppId: props.appId,
    pageIndex: pagination.value.pageIndex + 1,
    pageSize: pagination.value.pageSize,
    keyword: keyword.value || undefined,
  }),
})

const rows = computed(() => versionQuery.data.value?.data.items ?? [])
const total = computed(() => Number(versionQuery.data.value?.data.totalCount ?? 0))

function onPageChange(updater: Updater<PaginationState>) {
  pagination.value = typeof updater === 'function' ? updater(pagination.value) : updater
}

async function refresh() {
  await queryClient.invalidateQueries({ queryKey: ['app-version-page'] })
}

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(row: AppVersionListItem) {
  editing.value = row
  formOpen.value = true
}

function askRemoveVersion(row: AppVersionListItem) {
  deleting.value = row
  deleteOpen.value = true
}

async function removeVersion() {
  const row = deleting.value
  if (!row)
    return
  deleting.value = null
  try {
    await deleteAppVersionApi({ clientAppId: props.appId, id: row.id })
    toast.success(t('admin.deleteSuccess'))
    await refresh()
  }
  catch (error) {
    toast.error(toastAdminError(error))
  }
}

const columns = computed<DataTableColumnDef<AppVersionListItem>[]>(() => [
  { accessorKey: 'version', header: t('clientApp.version.version') },
  { accessorKey: 'versionCode', header: t('clientApp.version.versionCode') },
  {
    accessorKey: 'updateType',
    header: t('clientApp.version.updateType'),
    cell: ({ row }) => row.original.updateType === 1 ? t('clientApp.version.force') : t('clientApp.version.optional'),
  },
  {
    accessorKey: 'status',
    header: t('clientApp.columns.status'),
    cell: ({ row }) => [t('clientApp.version.draft'), t('clientApp.version.gray'), t('clientApp.version.full'), t('clientApp.version.offline')][row.original.status] ?? String(row.original.status),
  },
  {
    id: 'actions',
    header: t('common.actions'),
    cell: ({ row }) => h('div', { class: 'flex gap-2' }, [
      h(Button, { size: 'sm', variant: 'outline', onClick: () => openEdit(row.original) }, () => t('common.edit')),
      h(Button, { size: 'sm', variant: 'outline', onClick: () => askRemoveVersion(row.original) }, () => t('common.delete')),
    ]),
  },
])
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between gap-2">
      <ListSearchBar
        v-model="keywordInput"
        :placeholder="t('clientApp.version.search')"
        @search="search"
        @reset="reset"
      />
      <Button @click="openCreate">
        {{ t('clientApp.version.create') }}
      </Button>
    </div>
    <DataTable
      :loading="versionQuery.isFetching.value"
      :data="rows"
      :columns="columns"
      :server-pagination="{
        state: pagination,
        rowCount: total,
        onChange: onPageChange,
      }"
    />
  </div>

  <AppVersionFormDialog
    v-model:open="formOpen"
    :app-id="appId"
    :version="editing"
    @saved="refresh"
  />
  <AdminDeleteConfirm v-model:open="deleteOpen" @confirm="removeVersion" />
</template>
