<script setup lang="ts">
import { useMutation, useQuery } from '@tanstack/vue-query'
import { computed, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { AppMenuRow } from '@/services/api/viv.app.api'

import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { getMenuOptionsApi, saveMenuApi } from '@/services/api/viv.app.api'
import { flattenPermissionCodes, getPermissionCatalogApi } from '@/services/api/viv.permission.api'
import { toastAdminError } from '@/utils/admin'

const props = defineProps<{
  appId: string
  menu: AppMenuRow | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

const form = reactive({
  id: 0 as number | string,
  parentId: 0 as number | string,
  title: '',
  type: 1,
  menuCode: '',
  icon: '',
  sort: 1,
  isVisible: true,
  routeConfig: '',
  description: '',
  status: 0,
})

const optionsQuery = useQuery({
  queryKey: computed(() => ['app-menu-options', props.appId]),
  queryFn: () => getMenuOptionsApi(props.appId),
  enabled: open,
})

const catalogQuery = useQuery({
  queryKey: ['permission-catalog'],
  queryFn: getPermissionCatalogApi,
  enabled: open,
})

const menuOptions = computed(() => optionsQuery.data.value?.data ?? [])
const menuCodes = computed(() => flattenPermissionCodes(catalogQuery.data.value?.data, 1))

watch(() => [open.value, props.menu] as const, ([isOpen, menu]) => {
  if (!isOpen)
    return
  Object.assign(form, menu
    ? {
        id: menu.id,
        parentId: menu.parentId,
        title: menu.title,
        type: menu.type,
        menuCode: menu.menuCode ?? '',
        icon: menu.icon ?? '',
        sort: menu.sort,
        isVisible: menu.isVisible,
        routeConfig: menu.routeConfig ?? '',
        description: menu.description ?? '',
        status: menu.status,
      }
    : {
        id: 0,
        parentId: 0,
        title: '',
        type: 1,
        menuCode: '',
        icon: '',
        sort: 1,
        isVisible: true,
        routeConfig: '',
        description: '',
        status: 0,
      })
})

const saveMutation = useMutation({
  mutationFn: () => saveMenuApi({
    clientAppId: props.appId,
    ...form,
    menuCode: form.menuCode || undefined,
    icon: form.icon || undefined,
    routeConfig: form.routeConfig || undefined,
    description: form.description || undefined,
  }),
  onSuccess: () => {
    open.value = false
    toast.success(t('admin.saveSuccess'))
    emit('saved')
  },
  onError: error => toast.error(toastAdminError(error)),
})
</script>

<template>
  <Modal v-model:open="open">
    <ModalContent class="max-h-[80vh] overflow-y-auto">
      <ModalHeader>
        <ModalTitle>{{ form.id ? t('common.edit') : t('clientApp.menu.create') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.title') }}</Label>
          <Input v-model="form.title" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.parent') }}</Label>
          <Select :model-value="String(form.parentId)" @update:model-value="form.parentId = String($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">
                {{ t('clientApp.menu.root') }}
              </SelectItem>
              <SelectItem v-for="item in menuOptions" :key="String(item.id)" :value="String(item.id)">
                {{ item.title }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.type') }}</Label>
          <Select :model-value="String(form.type)" @update:model-value="form.type = Number($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">
                {{ t('clientApp.menu.directory') }}
              </SelectItem>
              <SelectItem value="1">
                {{ t('clientApp.menu.page') }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.code') }}</Label>
          <Select :model-value="form.menuCode || '__empty'" @update:model-value="form.menuCode = $event === '__empty' ? '' : String($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__empty">
                -
              </SelectItem>
              <SelectItem v-for="item in menuCodes" :key="item.code" :value="item.code">
                {{ item.name }} ({{ item.code }})
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.icon') }}</Label>
          <Input v-model="form.icon" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.sort') }}</Label>
          <Input v-model.number="form.sort" type="number" />
        </div>
        <label class="flex items-center gap-2">
          <Checkbox :model-value="form.isVisible" @update:model-value="form.isVisible = Boolean($event)" />
          {{ t('clientApp.menu.visible') }}
        </label>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.route') }}</Label>
          <Textarea v-model="form.routeConfig" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.description') }}</Label>
          <Input v-model="form.description" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.status') }}</Label>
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
      </div>
      <ModalFooter>
        <Button :disabled="saveMutation.isPending.value" @click="saveMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>
</template>
