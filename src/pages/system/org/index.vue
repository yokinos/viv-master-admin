<script setup lang="ts">
import type { PaginationState, Updater } from '@tanstack/vue-table'

import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, h, reactive, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { DataTableColumnDef } from '@/components/data-table'
import type { OrgAppCeiling, OrgListItem, OrgSellRightItem } from '@/services/api/viv.org.api'

import AdminDeleteConfirm from '@/components/admin-delete-confirm.vue'
import { DataTable } from '@/components/data-table'
import { BasicPage } from '@/components/global-layout'
import ListSearchBar from '@/components/list-search-bar.vue'
import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useListSearch } from '@/composables/use-list-search'
import { usePermission } from '@/composables/use-permission'
import {
  deleteOrgApi,
  getOrgCeilingApi,
  getOrgPageApi,
  getOrgSellRightsApi,
  saveOrgApi,
  saveOrgCeilingApi,
  saveOrgSellRightsApi,
} from '@/services/api/viv.org.api'
import { toggleBit } from '@/utils/admin'

const { t } = useI18n()
const { can } = usePermission()
const queryClient = useQueryClient()

const pagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 10 })
const { keywordInput, keyword, search, reset } = useListSearch(pagination)
const dialogOpen = shallowRef(false)
const ceilingDialogOpen = shallowRef(false)
const sellDialogOpen = shallowRef(false)
const editingOrgId = shallowRef<string | number | null>(null)
const deleteOpen = shallowRef(false)
const deletingOrg = shallowRef<OrgListItem | null>(null)
const ceilingApps = shallowRef<OrgAppCeiling[]>([])
const sellVersions = shallowRef<OrgSellRightItem[]>([])

const orgQuery = useQuery({
  queryKey: computed(() => ['org-page', pagination.value, keyword.value]),
  queryFn: () => getOrgPageApi({
    pageIndex: pagination.value.pageIndex + 1,
    pageSize: pagination.value.pageSize,
    keyword: keyword.value || undefined,
  }),
})

const parentQuery = useQuery({
  queryKey: ['org-parents'],
  queryFn: () => getOrgPageApi({ pageIndex: 1, pageSize: 200 }),
})

const rows = computed(() => orgQuery.data.value?.data.items ?? [])
const total = computed(() => Number(orgQuery.data.value?.data.totalCount ?? 0))
const parents = computed(() => parentQuery.data.value?.data.items ?? [])

const form = reactive({
  id: 0 as number | string,
  parentId: 0 as number | string,
  name: '',
  orgCode: '',
  logoUrl: '',
  orgType: 0,
  remark: '',
  status: 0,
})

function onPageChange(updater: Updater<PaginationState>) {
  pagination.value = typeof updater === 'function' ? updater(pagination.value) : updater
}

function toastError(error: unknown) {
  toast.error(error instanceof Error ? error.message : 'Request failed')
}

function openCreate() {
  Object.assign(form, { id: 0, parentId: 0, name: '', orgCode: '', logoUrl: '', orgType: 0, remark: '', status: 0 })
  dialogOpen.value = true
}

function openEdit(row: OrgListItem) {
  Object.assign(form, {
    id: row.id,
    parentId: row.parentId,
    name: row.name,
    orgCode: row.orgCode,
    logoUrl: row.logoUrl ?? '',
    orgType: row.orgType,
    remark: row.remark ?? '',
    status: row.status,
  })
  dialogOpen.value = true
}

const saveMutation = useMutation({
  mutationFn: () => saveOrgApi({
    id: form.id,
    parentId: form.parentId,
    name: form.name,
    orgCode: form.orgCode,
    logoUrl: form.logoUrl || undefined,
    orgType: form.orgType,
    remark: form.remark || undefined,
    status: form.status,
  }),
  onSuccess: async () => {
    dialogOpen.value = false
    toast.success(t('admin.saveSuccess'))
    await queryClient.invalidateQueries({ queryKey: ['org-page'] })
    await queryClient.invalidateQueries({ queryKey: ['org-parents'] })
  },
  onError: toastError,
})

function askRemoveOrg(row: OrgListItem) {
  deletingOrg.value = row
  deleteOpen.value = true
}

async function removeOrg() {
  const row = deletingOrg.value
  if (!row)
    return
  deletingOrg.value = null
  try {
    await deleteOrgApi(row.id)
    toast.success(t('admin.deleteSuccess'))
    await queryClient.invalidateQueries({ queryKey: ['org-page'] })
  }
  catch (error) {
    toastError(error)
  }
}

async function openCeiling(row: OrgListItem) {
  editingOrgId.value = row.id
  const response = await getOrgCeilingApi(row.id)
  ceilingApps.value = (response.data.apps ?? []).map(app => ({
    ...app,
    menuBitIndexes: [...app.menuBitIndexes],
    actionBitIndexes: [...app.actionBitIndexes],
  }))
  ceilingDialogOpen.value = true
}

const saveCeilingMutation = useMutation({
  mutationFn: () => saveOrgCeilingApi({
    orgId: editingOrgId.value!,
    apps: ceilingApps.value
      .filter(app => app.included)
      .map(app => ({
        clientAppId: app.clientAppId,
        menuBitIndexes: app.menuBitIndexes,
        actionBitIndexes: app.actionBitIndexes,
      })),
  }),
  onSuccess: async () => {
    ceilingDialogOpen.value = false
    toast.success(t('admin.saveSuccess'))
  },
  onError: toastError,
})

async function openSellRights(row: OrgListItem) {
  editingOrgId.value = row.id
  const response = await getOrgSellRightsApi(row.id)
  sellVersions.value = (response.data.versions ?? []).map(item => ({ ...item }))
  sellDialogOpen.value = true
}

const saveSellMutation = useMutation({
  mutationFn: () => saveOrgSellRightsApi({
    orgId: editingOrgId.value!,
    versions: sellVersions.value
      .filter(item => item.included)
      .map(item => ({
        systemVersionId: item.systemVersionId,
        totalPoints: Number(item.totalPoints) || 0,
        remark: item.remark || undefined,
      })),
  }),
  onSuccess: async () => {
    sellDialogOpen.value = false
    toast.success(t('admin.saveSuccess'))
  },
  onError: toastError,
})

const columns = computed<DataTableColumnDef<OrgListItem>[]>(() => [
  { accessorKey: 'name', header: t('org.columns.name') },
  { accessorKey: 'orgCode', header: t('org.columns.code') },
  { accessorKey: 'parentName', header: t('org.columns.parent') },
  { accessorKey: 'level', header: t('org.columns.level') },
  {
    accessorKey: 'orgType',
    header: t('org.columns.type'),
    cell: ({ row }) => row.original.orgType === 1 ? t('org.form.oem') : t('org.form.viv'),
  },
  {
    accessorKey: 'status',
    header: t('org.columns.status'),
    cell: ({ row }) => row.original.status === 0 ? t('admin.enabled') : t('admin.disabled'),
  },
  {
    id: 'actions',
    header: t('common.actions'),
    cell: ({ row }) => h('div', { class: 'flex flex-wrap gap-2' }, [
      can('org:edit')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openEdit(row.original) }, () => t('common.edit'))
        : null,
      can('org:ceiling')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openCeiling(row.original) }, () => t('org.ceiling'))
        : null,
      can('org:sellRights')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openSellRights(row.original) }, () => t('org.sellRights'))
        : null,
      can('org:delete')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => askRemoveOrg(row.original) }, () => t('common.delete'))
        : null,
    ]),
  },
])
</script>

<template>
  <BasicPage
    :title="t('org.title')"
    :description="t('org.description')"
    sticky
  >
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-2">
        <ListSearchBar
          v-model="keywordInput"
          :placeholder="t('org.search')"
          @search="search"
          @reset="reset"
        />
        <Button v-if="can('org:add')" @click="openCreate">
          {{ t('org.create') }}
        </Button>
      </div>
      <DataTable
        :loading="orgQuery.isFetching.value"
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
    <ModalContent>
      <ModalHeader>
        <ModalTitle>{{ form.id ? t('common.edit') : t('org.create') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('org.form.name') }}</Label>
          <Input v-model="form.name" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('org.form.code') }}</Label>
          <Input v-model="form.orgCode" :disabled="Boolean(form.id)" />
          <p class="text-xs text-muted-foreground">
            {{ t('org.form.codeHint') }}
          </p>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('org.form.parent') }}</Label>
          <Select :model-value="String(form.parentId)" @update:model-value="form.parentId = String($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">
                {{ t('org.form.root') }}
              </SelectItem>
              <SelectItem
                v-for="item in parents.filter(item => String(item.id) !== String(form.id))"
                :key="String(item.id)"
                :value="String(item.id)"
              >
                {{ item.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('org.form.type') }}</Label>
          <Select :model-value="String(form.orgType)" @update:model-value="form.orgType = Number($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">
                {{ t('org.form.viv') }}
              </SelectItem>
              <SelectItem value="1">
                {{ t('org.form.oem') }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('org.form.status') }}</Label>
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
          <Label>{{ t('org.form.logo') }}</Label>
          <Input v-model="form.logoUrl" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('org.form.remark') }}</Label>
          <Input v-model="form.remark" />
        </div>
      </div>
      <ModalFooter>
        <Button :disabled="saveMutation.isPending.value" @click="saveMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>

  <Modal v-model:open="ceilingDialogOpen">
    <ModalContent class="max-h-[80vh] overflow-y-auto">
      <ModalHeader>
        <ModalTitle>{{ t('org.ceiling') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-4">
        <div v-for="app in ceilingApps" :key="String(app.clientAppId)" class="rounded-md border p-3">
          <label class="flex items-center gap-2 font-medium">
            <Checkbox :model-value="app.included" @update:model-value="app.included = Boolean($event)" />
            {{ app.name }}
          </label>
          <div v-if="app.included" class="mt-3 grid gap-2 pl-6">
            <label v-for="menu in app.menus" :key="`menu-${menu.bitIndex}`" class="flex items-center gap-2 text-sm">
              <Checkbox
                :model-value="app.menuBitIndexes.includes(menu.bitIndex)"
                @update:model-value="app.menuBitIndexes = toggleBit(app.menuBitIndexes, menu.bitIndex, Boolean($event))"
              />
              {{ menu.title }}
            </label>
            <label v-for="action in app.actions" :key="`action-${action.bitIndex}`" class="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox
                :model-value="app.actionBitIndexes.includes(action.bitIndex)"
                @update:model-value="app.actionBitIndexes = toggleBit(app.actionBitIndexes, action.bitIndex, Boolean($event))"
              />
              {{ action.name }}
            </label>
          </div>
        </div>
      </div>
      <ModalFooter>
        <Button :disabled="saveCeilingMutation.isPending.value" @click="saveCeilingMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>

  <Modal v-model:open="sellDialogOpen">
    <ModalContent class="max-h-[80vh] overflow-y-auto">
      <ModalHeader>
        <ModalTitle>{{ t('org.sellRights') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div v-for="item in sellVersions" :key="String(item.systemVersionId)" class="rounded-md border p-3">
          <label class="flex items-center gap-2 font-medium">
            <Checkbox :model-value="item.included" @update:model-value="item.included = Boolean($event)" />
            {{ item.name }} ({{ item.code }})
          </label>
          <div v-if="item.included" class="mt-3 grid gap-2 pl-6">
            <div class="grid gap-1">
              <Label>{{ t('org.points') }}</Label>
              <Input v-model.number="item.totalPoints" type="number" />
            </div>
            <p class="text-xs text-muted-foreground">
              {{ t('org.usedPoints') }}: {{ item.usedPoints }}
            </p>
          </div>
        </div>
      </div>
      <ModalFooter>
        <Button :disabled="saveSellMutation.isPending.value" @click="saveSellMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>

  <AdminDeleteConfirm v-model:open="deleteOpen" @confirm="removeOrg" />
</template>
