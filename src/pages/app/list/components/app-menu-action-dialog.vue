<script setup lang="ts">
import { useMutation, useQuery } from '@tanstack/vue-query'
import { computed, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { MenuAdminAction } from '@/services/api/viv.app.api'

import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { saveMenuActionApi } from '@/services/api/viv.app.api'
import { flattenPermissionCodes, getPermissionCatalogApi } from '@/services/api/viv.permission.api'
import { toastAdminError } from '@/utils/admin'

const props = defineProps<{
  appId: string
  menuId: number | string
  action: MenuAdminAction | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

const form = reactive({
  id: 0 as number | string,
  menuId: 0 as number | string,
  name: '',
  actionCode: '',
  sort: 1,
  remark: '',
  status: 0,
})

const catalogQuery = useQuery({
  queryKey: ['permission-catalog'],
  queryFn: getPermissionCatalogApi,
  enabled: open,
})

const actionCodes = computed(() => flattenPermissionCodes(catalogQuery.data.value?.data, 2))

watch(() => [open.value, props.action, props.menuId] as const, ([isOpen, action, menuId]) => {
  if (!isOpen)
    return
  Object.assign(form, action
    ? {
        id: action.id,
        menuId: action.menuId,
        name: action.name,
        actionCode: action.actionCode ?? '',
        sort: action.sort,
        remark: action.remark ?? '',
        status: action.status,
      }
    : {
        id: 0,
        menuId,
        name: '',
        actionCode: '',
        sort: 1,
        remark: '',
        status: 0,
      })
})

const saveMutation = useMutation({
  mutationFn: () => saveMenuActionApi({
    clientAppId: props.appId,
    ...form,
    actionCode: form.actionCode || undefined,
    remark: form.remark || undefined,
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
    <ModalContent>
      <ModalHeader>
        <ModalTitle>{{ form.id ? t('common.edit') : t('clientApp.menu.createAction') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.actionName') }}</Label>
          <Input v-model="form.name" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.actionCode') }}</Label>
          <Select :model-value="form.actionCode || '__empty'" @update:model-value="form.actionCode = $event === '__empty' ? '' : String($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__empty">
                -
              </SelectItem>
              <SelectItem v-for="item in actionCodes" :key="item.code" :value="item.code">
                {{ item.name }} ({{ item.code }})
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.sort') }}</Label>
          <Input v-model.number="form.sort" type="number" />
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
