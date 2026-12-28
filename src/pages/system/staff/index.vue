<script setup lang="ts">
import type { PaginationState, Updater } from '@tanstack/vue-table'

import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, h, reactive, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { DataTableColumnDef } from '@/components/data-table'
import type { RoleListItem, StaffListItem } from '@/services/api/viv.user.api'

import { DataTable } from '@/components/data-table'
import { BasicPage } from '@/components/global-layout'
import ListSearchBar from '@/components/list-search-bar.vue'
import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useListSearch } from '@/composables/use-list-search'
import { usePermission } from '@/composables/use-permission'
import {
  getRoleGrantsApi,
  getRolePageApi,
  getStaffPageApi,
  getStaffRolesApi,
  saveRoleApi,
  saveRoleGrantsApi,
  saveStaffApi,
  saveStaffRolesApi,
} from '@/services/api/viv.user.api'

const { t } = useI18n()
const { can } = usePermission()
const queryClient = useQueryClient()

const tab = shallowRef('staff')
const staffPagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 10 })
const rolePagination = shallowRef<PaginationState>({ pageIndex: 0, pageSize: 10 })
const {
  keywordInput: staffKeywordInput,
  keyword: staffKeyword,
  search: searchStaff,
  reset: resetStaff,
} = useListSearch(staffPagination)
const {
  keywordInput: roleKeywordInput,
  keyword: roleKeyword,
  search: searchRole,
  reset: resetRole,
} = useListSearch(rolePagination)

const staffQuery = useQuery({
  queryKey: computed(() => ['staff-page', staffPagination.value, staffKeyword.value]),
  queryFn: () => getStaffPageApi({
    pageIndex: staffPagination.value.pageIndex + 1,
    pageSize: staffPagination.value.pageSize,
    keyword: staffKeyword.value || undefined,
  }),
})

const roleQuery = useQuery({
  queryKey: computed(() => ['role-page', rolePagination.value, roleKeyword.value]),
  queryFn: () => getRolePageApi({
    pageIndex: rolePagination.value.pageIndex + 1,
    pageSize: rolePagination.value.pageSize,
    keyword: roleKeyword.value || undefined,
  }),
})

const staffRows = computed(() => staffQuery.data.value?.data.items ?? [])
const roleRows = computed(() => roleQuery.data.value?.data.items ?? [])
const staffTotal = computed(() => Number(staffQuery.data.value?.data.totalCount ?? 0))
const roleTotal = computed(() => Number(roleQuery.data.value?.data.totalCount ?? 0))

function onStaffPageChange(updater: Updater<PaginationState>) {
  staffPagination.value = typeof updater === 'function' ? updater(staffPagination.value) : updater
}

function onRolePageChange(updater: Updater<PaginationState>) {
  rolePagination.value = typeof updater === 'function' ? updater(rolePagination.value) : updater
}

const staffDialogOpen = shallowRef(false)
const roleDialogOpen = shallowRef(false)
const staffRoleDialogOpen = shallowRef(false)
const grantDialogOpen = shallowRef(false)

const staffForm = reactive({
  id: 0 as number | string,
  name: '',
  nickName: '',
  phone: '',
  password: '',
  status: 0,
})

const roleForm = reactive({
  id: 0 as number | string,
  name: '',
  roleCode: '',
  remark: '',
  status: 0,
})

const editingStaffId = shallowRef<string | number | null>(null)
const selectedRoleIds = shallowRef<Array<string | number>>([])
const grantRoleId = shallowRef<string | number | null>(null)
const roleRowsForAssign = shallowRef<RoleListItem[]>([])
const grantApps = shallowRef<Array<{
  clientAppId: string | number
  name: string
  included: boolean
  menuBitIndexes: number[]
  actionBitIndexes: number[]
  menus: Array<{ bitIndex: number, title: string }>
  actions: Array<{ bitIndex: number, name: string, menuId: string | number }>
}>>([])

function openCreateStaff() {
  Object.assign(staffForm, { id: 0, name: '', nickName: '', phone: '', password: '', status: 0 })
  staffDialogOpen.value = true
}

function openEditStaff(row: StaffListItem) {
  Object.assign(staffForm, {
    id: row.id,
    name: row.name,
    nickName: row.nickName ?? '',
    phone: row.phone ?? '',
    password: '',
    status: row.status,
  })
  staffDialogOpen.value = true
}

function openCreateRole() {
  Object.assign(roleForm, { id: 0, name: '', roleCode: '', remark: '', status: 0 })
  roleDialogOpen.value = true
}

function openEditRole(row: RoleListItem) {
  Object.assign(roleForm, {
    id: row.id,
    name: row.name,
    roleCode: row.roleCode,
    remark: row.remark ?? '',
    status: row.status,
  })
  roleDialogOpen.value = true
}

const saveStaffMutation = useMutation({
  mutationFn: () => saveStaffApi({
    id: staffForm.id,
    name: staffForm.name,
    nickName: staffForm.nickName,
    phone: staffForm.phone,
    password: staffForm.password || undefined,
    status: staffForm.status,
  }),
  onSuccess: async () => {
    staffDialogOpen.value = false
    toast.success(t('staff.saveSuccess'))
    await queryClient.invalidateQueries({ queryKey: ['staff-page'] })
  },
})

const saveRoleMutation = useMutation({
  mutationFn: () => saveRoleApi({
    id: roleForm.id,
    name: roleForm.name,
    roleCode: roleForm.roleCode,
    remark: roleForm.remark,
    status: roleForm.status,
  }),
  onSuccess: async () => {
    roleDialogOpen.value = false
    toast.success(t('staff.saveSuccess'))
    await queryClient.invalidateQueries({ queryKey: ['role-page'] })
  },
})

async function openStaffRoles(row: StaffListItem) {
  editingStaffId.value = row.id
  const [roles, assigned] = await Promise.all([
    getRolePageApi({ pageIndex: 1, pageSize: 100 }),
    getStaffRolesApi(row.id),
  ])
  selectedRoleIds.value = assigned.data.roleIds ?? []
  roleRowsForAssign.value = roles.data.items ?? []
  staffRoleDialogOpen.value = true
}

function toggleRole(roleId: string | number, checked: boolean) {
  const next = new Set(selectedRoleIds.value.map(String))
  if (checked)
    next.add(String(roleId))
  else
    next.delete(String(roleId))
  selectedRoleIds.value = [...next]
}

const saveStaffRolesMutation = useMutation({
  mutationFn: () => saveStaffRolesApi({
    userId: editingStaffId.value!,
    roleIds: selectedRoleIds.value,
  }),
  onSuccess: async () => {
    staffRoleDialogOpen.value = false
    toast.success(t('staff.saveSuccess'))
    await queryClient.invalidateQueries({ queryKey: ['staff-page'] })
  },
})

async function openRoleGrants(row: RoleListItem) {
  grantRoleId.value = row.id
  const response = await getRoleGrantsApi(row.id)
  grantApps.value = (response.data.apps ?? []).map(app => ({
    clientAppId: app.clientAppId,
    name: app.name,
    included: app.included,
    menuBitIndexes: [...app.menuBitIndexes],
    actionBitIndexes: [...app.actionBitIndexes],
    menus: app.menus.map(menu => ({ bitIndex: menu.bitIndex, title: menu.title })),
    actions: app.actions.map(action => ({ bitIndex: action.bitIndex, name: action.name, menuId: action.menuId })),
  }))
  grantDialogOpen.value = true
}

function toggleBit(list: number[], bit: number, checked: boolean) {
  const next = new Set(list)
  if (checked)
    next.add(bit)
  else
    next.delete(bit)
  return [...next]
}

const saveGrantsMutation = useMutation({
  mutationFn: () => saveRoleGrantsApi({
    roleId: grantRoleId.value!,
    apps: grantApps.value
      .filter(app => app.included)
      .map(app => ({
        clientAppId: app.clientAppId,
        menuBitIndexes: app.menuBitIndexes,
        actionBitIndexes: app.actionBitIndexes,
      })),
  }),
  onSuccess: async () => {
    grantDialogOpen.value = false
    toast.success(t('staff.saveSuccess'))
    await queryClient.invalidateQueries({ queryKey: ['role-page'] })
  },
})

const staffColumns = computed<DataTableColumnDef<StaffListItem>[]>(() => [
  { accessorKey: 'name', header: t('staff.columns.name') },
  { accessorKey: 'nickName', header: t('staff.columns.nickName') },
  { accessorKey: 'phone', header: t('staff.columns.phone') },
  {
    accessorKey: 'roleNames',
    header: t('staff.columns.roles'),
    cell: ({ row }) => row.original.roleNames.join(', ') || '-',
  },
  {
    accessorKey: 'status',
    header: t('staff.columns.status'),
    cell: ({ row }) => row.original.status === 0 ? t('staff.enabled') : t('staff.disabled'),
  },
  {
    id: 'actions',
    header: t('common.actions'),
    cell: ({ row }) => h('div', { class: 'flex gap-2' }, [
      can('user:edit')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openEditStaff(row.original) }, () => t('common.edit'))
        : null,
      can('user:role')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openStaffRoles(row.original) }, () => t('staff.assignRoles'))
        : null,
    ]),
  },
])

const roleColumns = computed<DataTableColumnDef<RoleListItem>[]>(() => [
  { accessorKey: 'name', header: t('staff.columns.roleName') },
  { accessorKey: 'roleCode', header: t('staff.columns.roleCode') },
  { accessorKey: 'appCount', header: t('staff.columns.appCount') },
  {
    accessorKey: 'status',
    header: t('staff.columns.status'),
    cell: ({ row }) => row.original.status === 0 ? t('staff.enabled') : t('staff.disabled'),
  },
  {
    id: 'actions',
    header: t('common.actions'),
    cell: ({ row }) => h('div', { class: 'flex gap-2' }, [
      can('user:role')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openEditRole(row.original) }, () => t('common.edit'))
        : null,
      can('user:role')
        ? h(Button, { size: 'sm', variant: 'outline', onClick: () => openRoleGrants(row.original) }, () => t('staff.assignGrants'))
        : null,
    ]),
  },
])
</script>

<template>
  <BasicPage
    :title="t('staff.title')"
    :description="t('staff.description')"
    sticky
  >
    <Tabs v-model="tab">
      <TabsList>
        <TabsTrigger value="staff">
          {{ t('staff.tabs.staff') }}
        </TabsTrigger>
        <TabsTrigger value="roles">
          {{ t('staff.tabs.roles') }}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="staff" class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <ListSearchBar
            v-model="staffKeywordInput"
            :placeholder="t('staff.searchStaff')"
            @search="searchStaff"
            @reset="resetStaff"
          />
          <Button v-if="can('user:add')" @click="openCreateStaff">
            {{ t('staff.createStaff') }}
          </Button>
        </div>
        <DataTable
          :loading="staffQuery.isFetching.value"
          :data="staffRows"
          :columns="staffColumns"
          :server-pagination="{
            state: staffPagination,
            rowCount: staffTotal,
            onChange: onStaffPageChange,
          }"
        >
          <template #empty>
            {{ t('staff.tabs.staff') }}
          </template>
        </DataTable>
      </TabsContent>

      <TabsContent value="roles" class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <ListSearchBar
            v-model="roleKeywordInput"
            :placeholder="t('staff.searchRole')"
            @search="searchRole"
            @reset="resetRole"
          />
          <Button v-if="can('user:role')" @click="openCreateRole">
            {{ t('staff.createRole') }}
          </Button>
        </div>
        <DataTable
          :loading="roleQuery.isFetching.value"
          :data="roleRows"
          :columns="roleColumns"
          :server-pagination="{
            state: rolePagination,
            rowCount: roleTotal,
            onChange: onRolePageChange,
          }"
        />
      </TabsContent>
    </Tabs>
  </BasicPage>

  <Modal v-model:open="staffDialogOpen">
    <ModalContent>
      <ModalHeader>
        <ModalTitle>{{ staffForm.id ? t('common.edit') : t('staff.createStaff') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('staff.form.name') }}</Label>
          <Input v-model="staffForm.name" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('staff.form.nickName') }}</Label>
          <Input v-model="staffForm.nickName" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('staff.form.phone') }}</Label>
          <Input v-model="staffForm.phone" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('staff.form.password') }}</Label>
          <Input v-model="staffForm.password" type="password" />
          <p class="text-xs text-muted-foreground">
            {{ t('staff.form.passwordHint') }}
          </p>
        </div>
      </div>
      <ModalFooter>
        <Button :disabled="saveStaffMutation.isPending.value" @click="saveStaffMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>

  <Modal v-model:open="roleDialogOpen">
    <ModalContent>
      <ModalHeader>
        <ModalTitle>{{ roleForm.id ? t('common.edit') : t('staff.createRole') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('staff.form.roleName') }}</Label>
          <Input v-model="roleForm.name" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('staff.form.roleCode') }}</Label>
          <Input v-model="roleForm.roleCode" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('staff.form.remark') }}</Label>
          <Input v-model="roleForm.remark" />
        </div>
      </div>
      <ModalFooter>
        <Button :disabled="saveRoleMutation.isPending.value" @click="saveRoleMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>

  <Modal v-model:open="staffRoleDialogOpen">
    <ModalContent>
      <ModalHeader>
        <ModalTitle>{{ t('staff.assignRoles') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-2">
        <label
          v-for="role in roleRowsForAssign"
          :key="String(role.id)"
          class="flex items-center gap-2"
        >
          <Checkbox
            :model-value="selectedRoleIds.map(String).includes(String(role.id))"
            @update:model-value="toggleRole(role.id, Boolean($event))"
          />
          <span>{{ role.name }}</span>
        </label>
        <p v-if="roleRowsForAssign.length === 0" class="text-sm text-muted-foreground">
          {{ t('staff.emptyRoles') }}
        </p>
      </div>
      <ModalFooter>
        <Button :disabled="saveStaffRolesMutation.isPending.value" @click="saveStaffRolesMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>

  <Modal v-model:open="grantDialogOpen">
    <ModalContent class="max-h-[80vh] overflow-y-auto">
      <ModalHeader>
        <ModalTitle>{{ t('staff.assignGrants') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-4">
        <div v-for="app in grantApps" :key="String(app.clientAppId)" class="rounded-md border p-3">
          <label class="flex items-center gap-2 font-medium">
            <Checkbox
              :model-value="app.included"
              @update:model-value="app.included = Boolean($event)"
            />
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
        <Button :disabled="saveGrantsMutation.isPending.value" @click="saveGrantsMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>
</template>
