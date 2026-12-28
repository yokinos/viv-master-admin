<script setup lang="ts">
import type { PaginationState, Updater } from '@tanstack/vue-table'

import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, h, reactive, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { DataTableColumnDef } from '@/components/data-table'
import type { PermissionNode } from '@/services/api/viv.app.api'
import type { VersionListItem } from '@/services/api/viv.version.api'

import { DataTable } from '@/components/data-table'
import { BasicPage } from '@/components/global-layout'
import ListSearchBar from '@/components/list-search-bar.vue'
import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useListSearch } from '@/composables/use-list-search'
import { usePermission } from '@/composables/use-permission'
import { getAppPageApi, getAppPermissionsApi } from '@/services/api/viv.app.api'
import { getVersionPageApi, saveVersionApi } from '@/services/api/viv.version.api'
import { sameId, toggleId } from '@/utils/admin'

interface GrantApp {
  clientAppId: string | number
  name: string
  included: boolean
  menuIds: Array<string | number>
  actionIds: Array<string | number>
  tree: PermissionNode[]
}

const { t } = useI18n()
const { can } = usePermission()
const queryClient = useQueryClient()

const pagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 10 })
const { keywordInput, keyword, search, reset } = useListSearch(pagination)
const dialogOpen = shallowRef(false)
const grantApps = shallowRef<GrantApp[]>([])

const versionQuery = useQuery({
  queryKey: computed(() => ['sell-version-page', pagination.value, keyword.value]),
  queryFn: () => getVersionPageApi({
    pageIndex: pagination.value.pageIndex + 1,
    pageSize: pagination.value.pageSize,
    keyword: keyword.value || undefined,
  }),
})

const rows = computed(() => versionQuery.data.value?.data.items ?? [])
const total = computed(() => Number(versionQuery.data.value?.data.totalCount ?? 0))

const form = reactive({
  id: 0 as number | string,
  name: '',
  code: '',
  price: 0,
  validDays: 0,
  description: '',
  remark: '',
  status: 0,
})

function onPageChange(updater: Updater<PaginationState>) {
  pagination.value = typeof updater === 'function' ? updater(pagination.value) : updater
}

function toastError(error: unknown) {
  toast.error(error instanceof Error ? error.message : 'Request failed')
}

function flattenNodes(nodes: PermissionNode[] | null | undefined, kinds: number[]) {
  const result: PermissionNode[] = []
  function walk(items: PermissionNode[]) {
    for (const item of items) {
      if (kinds.includes(item.kind))
        result.push(item)
      if (item.children?.length)
        walk(item.children)
    }
  }
  walk(nodes ?? [])
  return result
}

async function loadGrantApps(existing?: VersionListItem) {
  const apps = await getAppPageApi({ pageIndex: 1, pageSize: 200 })
  const links = existing?.apps ?? []
  grantApps.value = await Promise.all((apps.data.items ?? []).map(async (app) => {
    const link = links.find(item => sameId(item.clientAppId, app.id))
    const tree = can('app:menu')
      ? (await getAppPermissionsApi(app.id)).data ?? []
      : []
    return {
      clientAppId: app.id,
      name: app.name || String(app.appKey || app.id),
      included: Boolean(link),
      menuIds: [...(link?.menuIds ?? [])],
      actionIds: [...(link?.actionIds ?? [])],
      tree,
    }
  }))
}

async function openCreate() {
  Object.assign(form, { id: 0, name: '', code: '', price: 0, validDays: 0, description: '', remark: '', status: 0 })
  await loadGrantApps()
  dialogOpen.value = true
}

async function openEdit(row: VersionListItem) {
  Object.assign(form, {
    id: row.id,
    name: row.name,
    code: row.code,
    price: Number(row.price) || 0,
    validDays: row.validDays,
    description: row.description ?? '',
    remark: row.remark ?? '',
    status: row.status,
  })
  await loadGrantApps(row)
  dialogOpen.value = true
}

const saveMutation = useMutation({
  mutationFn: () => saveVersionApi({
    id: form.id,
    name: form.name,
    code: form.code,
    price: Number(form.price) || 0,
    validDays: Number(form.validDays) || 0,
    description: form.description || undefined,
    remark: form.remark || undefined,
    status: form.status,
    apps: grantApps.value
      .filter(app => app.included)
      .map(app => ({
        clientAppId: app.clientAppId,
        menuIds: app.menuIds,
        actionIds: app.actionIds,
      })),
  }),
  onSuccess: async () => {
    dialogOpen.value = false
    toast.success(t('admin.saveSuccess'))
    await queryClient.invalidateQueries({ queryKey: ['sell-version-page'] })
  },
  onError: toastError,
})

const columns = computed<DataTableColumnDef<VersionListItem>[]>(() => [
  { accessorKey: 'name', header: t('sellVersion.columns.name') },
  { accessorKey: 'code', header: t('sellVersion.columns.code') },
  { accessorKey: 'price', header: t('sellVersion.columns.price') },
  { accessorKey: 'validDays', header: t('sellVersion.columns.validDays') },
  { accessorKey: 'appCount', header: t('sellVersion.columns.appCount') },
  {
    accessorKey: 'status',
    header: t('sellVersion.columns.status'),
    cell: ({ row }) => row.original.status === 0 ? t('admin.enabled') : t('admin.disabled'),
  },
  {
    id: 'actions',
    header: t('common.actions'),
    cell: ({ row }) => h('div', { class: 'flex gap-2' }, [
      can('version:edit')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openEdit(row.original) }, () => t('common.edit'))
        : null,
    ]),
  },
])
</script>

<template>
  <BasicPage
    :title="t('sellVersion.title')"
    :description="t('sellVersion.description')"
    sticky
  >
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-2">
        <ListSearchBar
          v-model="keywordInput"
          :placeholder="t('sellVersion.search')"
          @search="search"
          @reset="reset"
        />
        <Button v-if="can('version:add')" @click="openCreate">
          {{ t('sellVersion.create') }}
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
  </BasicPage>

  <Modal v-model:open="dialogOpen">
    <ModalContent class="max-h-[80vh] overflow-y-auto sm:max-w-2xl">
      <ModalHeader>
        <ModalTitle>{{ form.id ? t('common.edit') : t('sellVersion.create') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('sellVersion.form.name') }}</Label>
          <Input v-model="form.name" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('sellVersion.form.code') }}</Label>
          <Input v-model="form.code" :disabled="Boolean(form.id)" />
          <p class="text-xs text-muted-foreground">
            {{ t('sellVersion.form.codeHint') }}
          </p>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('sellVersion.form.price') }}</Label>
          <Input v-model.number="form.price" type="number" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('sellVersion.form.validDays') }}</Label>
          <Input v-model.number="form.validDays" type="number" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('sellVersion.form.status') }}</Label>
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
          <Label>{{ t('sellVersion.form.description') }}</Label>
          <Textarea v-model="form.description" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('sellVersion.form.remark') }}</Label>
          <Input v-model="form.remark" />
        </div>

        <div class="grid gap-3">
          <h3 class="font-medium">
            {{ t('sellVersion.grants') }}
          </h3>
          <div v-for="app in grantApps" :key="String(app.clientAppId)" class="rounded-md border p-3">
            <label class="flex items-center gap-2 font-medium">
              <Checkbox :model-value="app.included" @update:model-value="app.included = Boolean($event)" />
              {{ app.name }}
            </label>
            <div v-if="app.included" class="mt-3 grid gap-2 pl-6">
              <label v-for="menu in flattenNodes(app.tree, [0, 1])" :key="`menu-${menu.id}`" class="flex items-center gap-2 text-sm">
                <Checkbox
                  :model-value="app.menuIds.map(String).includes(String(menu.id))"
                  @update:model-value="app.menuIds = toggleId(app.menuIds, menu.id, Boolean($event))"
                />
                {{ menu.title }}
              </label>
              <label v-for="action in flattenNodes(app.tree, [2])" :key="`action-${action.id}`" class="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox
                  :model-value="app.actionIds.map(String).includes(String(action.id))"
                  @update:model-value="app.actionIds = toggleId(app.actionIds, action.id, Boolean($event))"
                />
                {{ action.title }}
              </label>
            </div>
          </div>
        </div>
      </div>
      <ModalFooter>
        <Button :disabled="saveMutation.isPending.value" @click="saveMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>
</template>
