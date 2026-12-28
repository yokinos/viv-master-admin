<script setup lang="ts">
import { useMutation } from '@tanstack/vue-query'
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { MenuSubPageAdmin } from '@/services/api/viv.app.api'

import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { saveMenuSubPageApi } from '@/services/api/viv.app.api'
import { toastAdminError } from '@/utils/admin'

const props = defineProps<{
  appId: string
  menuId: number | string
  subPage: MenuSubPageAdmin | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

const form = reactive({
  id: 0 as number | string,
  menuId: 0 as number | string,
  title: '',
  routeConfig: '',
  sort: 1,
  isVisible: true,
  remark: '',
  status: 0,
})

watch(() => [open.value, props.subPage, props.menuId] as const, ([isOpen, subPage, menuId]) => {
  if (!isOpen)
    return
  Object.assign(form, subPage
    ? {
        id: subPage.id,
        menuId: subPage.menuId,
        title: subPage.title,
        routeConfig: subPage.routeConfig ?? '',
        sort: subPage.sort,
        isVisible: subPage.isVisible,
        remark: subPage.remark ?? '',
        status: subPage.status,
      }
    : {
        id: 0,
        menuId,
        title: '',
        routeConfig: '',
        sort: 1,
        isVisible: true,
        remark: '',
        status: 0,
      })
})

const saveMutation = useMutation({
  mutationFn: () => saveMenuSubPageApi({
    clientAppId: props.appId,
    ...form,
    routeConfig: form.routeConfig || undefined,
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
        <ModalTitle>{{ form.id ? t('common.edit') : t('clientApp.menu.createSubPage') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.title') }}</Label>
          <Input v-model="form.title" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.route') }}</Label>
          <Textarea v-model="form.routeConfig" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.menu.sort') }}</Label>
          <Input v-model.number="form.sort" type="number" />
        </div>
        <label class="flex items-center gap-2">
          <Checkbox :model-value="form.isVisible" @update:model-value="form.isVisible = Boolean($event)" />
          {{ t('clientApp.menu.visible') }}
        </label>
      </div>
      <ModalFooter>
        <Button :disabled="saveMutation.isPending.value" @click="saveMutation.mutate()">
          {{ t('common.save') }}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>
</template>
