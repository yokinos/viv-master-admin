<script setup lang="ts">
import type { PaginationState, Updater } from '@tanstack/vue-table'

import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, h, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { DataTableColumnDef } from '@/components/data-table'
import type { AppCarouselListItem } from '@/services/api/viv.app-content.api'

import AdminDeleteConfirm from '@/components/admin-delete-confirm.vue'
import { DataTable } from '@/components/data-table'
import ListSearchBar from '@/components/list-search-bar.vue'
import { Button } from '@/components/ui/button'
import { useListSearch } from '@/composables/use-list-search'
import { deleteCarouselApi, getCarouselPageApi } from '@/services/api/viv.app-content.api'
import { toastAdminError } from '@/utils/admin'

import AppCarouselFormDialog from './app-carousel-form-dialog.vue'

const props = defineProps<{ appId: string }>()

const { t } = useI18n()
const queryClient = useQueryClient()
const pagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 10 })
const { keywordInput, keyword, search, reset } = useListSearch(pagination)
const formOpen = shallowRef(false)
const editing = shallowRef<AppCarouselListItem | null>(null)
const deleteOpen = shallowRef(false)
const deleting = shallowRef<AppCarouselListItem | null>(null)

const carouselQuery = useQuery({
  queryKey: computed(() => ['app-carousel-page', props.appId, pagination.value, keyword.value]),
  queryFn: () => getCarouselPageApi({
    clientAppId: props.appId,
    pageIndex: pagination.value.pageIndex + 1,
    pageSize: pagination.value.pageSize,
    keyword: keyword.value || undefined,
  }),
})

const rows = computed(() => carouselQuery.data.value?.data.items ?? [])
const total = computed(() => Number(carouselQuery.data.value?.data.totalCount ?? 0))

function onPageChange(updater: Updater<PaginationState>) {
  pagination.value = typeof updater === 'function' ? updater(pagination.value) : updater
}

async function refresh() {
  await queryClient.invalidateQueries({ queryKey: ['app-carousel-page'] })
}

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(row: AppCarouselListItem) {
  editing.value = row
  formOpen.value = true
}

function askRemoveCarousel(row: AppCarouselListItem) {
  deleting.value = row
  deleteOpen.value = true
}

async function removeCarousel() {
  const row = deleting.value
  if (!row)
    return
  deleting.value = null
  try {
    await deleteCarouselApi({ clientAppId: props.appId, id: row.id })
    toast.success(t('admin.deleteSuccess'))
    await refresh()
  }
  catch (error) {
    toast.error(toastAdminError(error))
  }
}

const columns = computed<DataTableColumnDef<AppCarouselListItem>[]>(() => [
  { accessorKey: 'title', header: t('clientApp.carousel.title') },
  { accessorKey: 'position', header: t('clientApp.carousel.position') },
  { accessorKey: 'sort', header: t('clientApp.carousel.sort') },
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
      h(Button, { size: 'sm', variant: 'outline', onClick: () => askRemoveCarousel(row.original) }, () => t('common.delete')),
    ]),
  },
])
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between gap-2">
      <ListSearchBar
        v-model="keywordInput"
        :placeholder="t('clientApp.carousel.search')"
        @search="search"
        @reset="reset"
      />
      <Button @click="openCreate">
        {{ t('clientApp.carousel.create') }}
      </Button>
    </div>
    <DataTable
      :loading="carouselQuery.isFetching.value"
      :data="rows"
      :columns="columns"
      :server-pagination="{
        state: pagination,
        rowCount: total,
        onChange: onPageChange,
      }"
    />
  </div>

  <AppCarouselFormDialog
    v-model:open="formOpen"
    :app-id="appId"
    :carousel="editing"
    @saved="refresh"
  />
  <AdminDeleteConfirm v-model:open="deleteOpen" @confirm="removeCarousel" />
</template>
