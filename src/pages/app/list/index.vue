<script setup lang="ts">
import type { PaginationState, Updater } from '@tanstack/vue-table'

import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, h, reactive, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import type { DataTableColumnDef } from '@/components/data-table'
import type { ClientAppListItem } from '@/services/api/viv.app.api'

import { DataTable } from '@/components/data-table'
import { BasicPage } from '@/components/global-layout'
import ListSearchBar from '@/components/list-search-bar.vue'
import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useListSearch } from '@/composables/use-list-search'
import { usePermission } from '@/composables/use-permission'
import { getAppPageApi, saveAppApi } from '@/services/api/viv.app.api'

import AppWorkspace from './components/app-workspace.vue'

const { t } = useI18n()
const { can } = usePermission()
const route = useRoute()
const router = useRouter()
const queryClient = useQueryClient()

const pagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 10 })
const { keywordInput, keyword, search, reset } = useListSearch(pagination)
const dialogOpen = shallowRef(false)
const secretDialogOpen = shallowRef(false)
const createdSecret = shallowRef('')

const selectedAppId = computed(() => {
  const value = route.query.appId
  return typeof value === 'string' && value ? value : ''
})

const appQuery = useQuery({
  queryKey: computed(() => ['app-page', pagination.value, keyword.value]),
  queryFn: () => getAppPageApi({
    pageIndex: pagination.value.pageIndex + 1,
    pageSize: pagination.value.pageSize,
    keyword: keyword.value || undefined,
  }),
  enabled: computed(() => !selectedAppId.value),
})

const rows = computed(() => appQuery.data.value?.data.items ?? [])
const total = computed(() => Number(appQuery.data.value?.data.totalCount ?? 0))

const form = reactive({
  id: 0 as number | string,
  name: '',
  appKey: '',
  platform: 0,
  clientStack: 0,
  source: 0,
  status: 0,
  packageName: '',
  bundleId: '',
  remark: '',
})

const platforms = [
  { value: 0, label: 'Web' },
  { value: 1, label: 'H5' },
  { value: 2, label: 'Android' },
  { value: 3, label: 'iOS' },
  { value: 4, label: 'Windows' },
  { value: 5, label: 'macOS' },
  { value: 6, label: 'WeChat Mini Program' },
]

const stacks = [
  { value: 0, label: 'Vue' },
  { value: 1, label: 'React' },
  { value: 2, label: 'Angular' },
  { value: 20, label: 'Flutter' },
  { value: 22, label: 'UniApp' },
  { value: 32, label: 'Electron' },
]

const sources = [
  { value: 0, label: 'Viv' },
  { value: 1, label: 'OEM' },
  { value: 3, label: 'Other' },
]

function labelOf(options: Array<{ value: number, label: string }>, value: number) {
  return options.find(item => item.value === value)?.label ?? String(value)
}

function onPageChange(updater: Updater<PaginationState>) {
  pagination.value = typeof updater === 'function' ? updater(pagination.value) : updater
}

function openCreate() {
  Object.assign(form, {
    id: 0,
    name: '',
    appKey: '',
    platform: 0,
    clientStack: 0,
    source: 0,
    status: 0,
    packageName: '',
    bundleId: '',
    remark: '',
  })
  dialogOpen.value = true
}

function openEdit(row: ClientAppListItem) {
  Object.assign(form, {
    id: row.id,
    name: row.name ?? '',
    appKey: row.appKey ?? '',
    platform: row.platform,
    clientStack: row.clientStack,
    source: row.source,
    status: row.status,
    packageName: row.packageName ?? '',
    bundleId: row.bundleId ?? '',
    remark: row.remark ?? '',
  })
  dialogOpen.value = true
}

function openManage(row: ClientAppListItem) {
  void router.push({ path: '/app/list', query: { appId: String(row.id) } })
}

const saveMutation = useMutation({
  mutationFn: () => saveAppApi({
    id: form.id,
    name: form.name,
    appKey: form.appKey,
    platform: form.platform,
    clientStack: form.clientStack,
    source: form.source,
    status: form.status,
    packageName: form.packageName || undefined,
    bundleId: form.bundleId || undefined,
    remark: form.remark || undefined,
  }),
  onSuccess: async (response) => {
    dialogOpen.value = false
    toast.success(t('admin.saveSuccess'))
    if (response.data?.appSecret) {
      createdSecret.value = response.data.appSecret
      secretDialogOpen.value = true
    }
    await queryClient.invalidateQueries({ queryKey: ['app-page'] })
  },
  onError: (error) => {
    toast.error(error instanceof Error ? error.message : 'Request failed')
  },
})

const columns = computed<DataTableColumnDef<ClientAppListItem>[]>(() => [
  { accessorKey: 'name', header: t('clientApp.columns.name') },
  { accessorKey: 'appKey', header: t('clientApp.columns.appKey') },
  {
    accessorKey: 'platform',
    header: t('clientApp.columns.platform'),
    cell: ({ row }) => labelOf(platforms, row.original.platform),
  },
  {
    accessorKey: 'clientStack',
    header: t('clientApp.columns.stack'),
    cell: ({ row }) => labelOf(stacks, row.original.clientStack),
  },
  {
    accessorKey: 'source',
    header: t('clientApp.columns.source'),
    cell: ({ row }) => labelOf(sources, row.original.source),
  },
  {
    accessorKey: 'status',
    header: t('clientApp.columns.status'),
    cell: ({ row }) => row.original.status === 0 ? t('admin.enabled') : t('admin.disabled'),
  },
  {
    id: 'actions',
    header: t('common.actions'),
    cell: ({ row }) => h('div', { class: 'flex gap-2' }, [
      can('app:edit')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openEdit(row.original) }, () => t('common.edit'))
        : null,
      h(Button, { size: 'sm', variant: 'outline', onClick: () => openManage(row.original) }, () => t('clientApp.manage')),
    ]),
  },
])
</script>

<template>
  <AppWorkspace v-if="selectedAppId" :app-id="selectedAppId" />

  <BasicPage
    v-else
    :title="t('clientApp.title')"
    :description="t('clientApp.description')"
    sticky
  >
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-2">
        <ListSearchBar
          v-model="keywordInput"
          :placeholder="t('clientApp.search')"
          @search="search"
          @reset="reset"
        />
        <Button v-if="can('app:add')" @click="openCreate">
          {{ t('clientApp.create') }}
        </Button>
      </div>
      <DataTable
        :loading="appQuery.isFetching.value"
        :data="rows"
        :columns="columns"
        :server-pagination="{
          state: pagination,
          rowCount: total,
          onChange: onPageChange,
        }"
      />
    </div>
  </BasicPage>

  <Modal v-model:open="dialogOpen">
    <ModalContent class="max-h-[80vh] overflow-y-auto">
      <ModalHeader>
        <ModalTitle>{{ form.id ? t('common.edit') : t('clientApp.create') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('clientApp.form.name') }}</Label>
          <Input v-model="form.name" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.form.appKey') }}</Label>
          <Input v-model="form.appKey" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.form.platform') }}</Label>
          <Select :model-value="String(form.platform)" @update:model-value="form.platform = Number($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in platforms" :key="item.value" :value="String(item.value)">
                {{ item.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.form.stack') }}</Label>
          <Select :model-value="String(form.clientStack)" @update:model-value="form.clientStack = Number($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in stacks" :key="item.value" :value="String(item.value)">
                {{ item.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.form.source') }}</Label>
          <Select :model-value="String(form.source)" @update:model-value="form.source = Number($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in sources" :key="item.value" :value="String(item.value)">
                {{ item.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.form.status') }}</Label>
          <Select :model-value="String(form.status)" @update:model-value="form.status = Number($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">
                {{ t('admin.enabled') }}
              </SelectItem>
              <SelectItem value="1">
                {{ t('admin.disabled') }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.form.packageName') }}</Label>
          <Input v-model="form.packageName" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.form.bundleId') }}</Label>
          <Input v-model="form.bundleId" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.form.remark') }}</Label>
          <Textarea v-model="form.remark" />
        </div>
      </div>
      <ModalFooter>
        <Button :disabled="saveMutation.isPending.value" @click="saveMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>

  <Modal v-model:open="secretDialogOpen">
    <ModalContent>
      <ModalHeader>
        <ModalTitle>{{ t('clientApp.secretTitle') }}</ModalTitle>
      </ModalHeader>
      <p class="text-sm text-muted-foreground">
        {{ t('clientApp.secretHint') }}
      </p>
      <Input :model-value="createdSecret" readonly />
      <ModalFooter>
        <Button @click="secretDialogOpen = false">
          {{ t('common.close') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>
</template>
