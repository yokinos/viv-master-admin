<script setup lang="ts">
import type { PaginationState, Updater } from '@tanstack/vue-table'

import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, h, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { DataTableColumnDef } from '@/components/data-table'
import type { AppSettingListItem } from '@/services/api/viv.app-content.api'

import AdminDeleteConfirm from '@/components/admin-delete-confirm.vue'
import { DataTable } from '@/components/data-table'
import ListSearchBar from '@/components/list-search-bar.vue'
import { Button } from '@/components/ui/button'
import { useListSearch } from '@/composables/use-list-search'
import { deleteSettingApi, getSettingPageApi } from '@/services/api/viv.app-content.api'
import { toastAdminError } from '@/utils/admin'

import AppSettingFormDialog from './app-setting-form-dialog.vue'

const props = defineProps<{ appId: string }>()

const { t } = useI18n()
const queryClient = useQueryClient()
const pagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 10 })
const { keywordInput, keyword, search, reset } = useListSearch(pagination)
const formOpen = shallowRef(false)
const editing = shallowRef<AppSettingListItem | null>(null)
const deleteOpen = shallowRef(false)
const deleting = shallowRef<AppSettingListItem | null>(null)

const settingQuery = useQuery({
  queryKey: computed(() => ['app-setting-page', props.appId, pagination.value, keyword.value]),
  queryFn: () => getSettingPageApi({
    clientAppId: props.appId,
    pageIndex: pagination.value.pageIndex + 1,
    pageSize: pagination.value.pageSize,
    keyword: keyword.value || undefined,
  }),
})

const rows = computed(() => settingQuery.data.value?.data.items ?? [])
const total = computed(() => Number(settingQuery.data.value?.data.totalCount ?? 0))

function onPageChange(updater: Updater<PaginationState>) {
  pagination.value = typeof updater === 'function' ? updater(pagination.value) : updater
}

async function refresh() {
  await queryClient.invalidateQueries({ queryKey: ['app-setting-page'] })
}

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(row: AppSettingListItem) {
  editing.value = row
  formOpen.value = true
}

function askRemoveSetting(row: AppSettingListItem) {
  deleting.value = row
  deleteOpen.value = true
}

async function removeSetting() {
  const row = deleting.value
  if (!row)
    return
  deleting.value = null
  try {
    await deleteSettingApi({ clientAppId: props.appId, id: row.id })
    toast.success(t('admin.deleteSuccess'))
    await refresh()
  }
  catch (error) {
    toast.error(toastAdminError(error))
  }
}

const columns = computed<DataTableColumnDef<AppSettingListItem>[]>(() => [
  { accessorKey: 'name', header: t('clientApp.setting.name') },
  { accessorKey: 'configKey', header: t('clientApp.setting.key') },
  { accessorKey: 'configValue', header: t('clientApp.setting.value') },
  {
    accessorKey: 'status',
    header: t('clientApp.columns.status'),
    cell: ({ row }) => row.original.status === 0 ? t('admin.enabled') : t('admin.disabled'),
  },
  {
    id: 'actions',
    header: t('common.actions'),
    cell: ({ row }) => h('div', { class: 'flex gap-2' }, [
      h(Button, { size: 'sm', variant: 'outline', onClick: () => openEdit(row.original) }, () => t('common.edit')),
      h(Button, { size: 'sm', variant: 'outline', onClick: () => askRemoveSetting(row.original) }, () => t('common.delete')),
    ]),
  },
])
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between gap-2">
      <ListSearchBar
        v-model="keywordInput"
        :placeholder="t('clientApp.setting.search')"
        @search="search"
        @reset="reset"
      />
      <Button @click="openCreate">
        {{ t('clientApp.setting.create') }}
      </Button>
    </div>
    <DataTable
      :loading="settingQuery.isFetching.value"
      :data="rows"
      :columns="columns"
      :server-pagination="{
        state: pagination,
        rowCount: total,
        onChange: onPageChange,
      }"
    />
  </div>

  <AppSettingFormDialog
    v-model:open="formOpen"
    :app-id="appId"
    :setting="editing"
    @saved="refresh"
  />
  <AdminDeleteConfirm v-model:open="deleteOpen" @confirm="removeSetting" />
</template>
