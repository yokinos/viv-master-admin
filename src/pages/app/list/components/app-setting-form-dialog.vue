<script setup lang="ts">
import { useMutation } from '@tanstack/vue-query'
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { AppSettingListItem } from '@/services/api/viv.app-content.api'

import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { saveSettingApi } from '@/services/api/viv.app-content.api'
import { toastAdminError } from '@/utils/admin'

const props = defineProps<{
  appId: string
  setting: AppSettingListItem | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

const form = reactive({
  id: 0 as number | string,
  groupId: 0 as number | string,
  configKey: '',
  configValue: '',
  name: '',
  remark: '',
  status: 0,
})

watch(() => [open.value, props.setting] as const, ([isOpen, setting]) => {
  if (!isOpen)
    return
  Object.assign(form, setting
    ? {
        id: setting.id,
        groupId: setting.groupId,
        configKey: setting.configKey,
        configValue: setting.configValue ?? '',
        name: setting.name,
        remark: setting.remark ?? '',
        status: setting.status,
      }
    : {
        id: 0,
        groupId: 0,
        configKey: '',
        configValue: '',
        name: '',
        remark: '',
        status: 0,
      })
})

const saveMutation = useMutation({
  mutationFn: () => saveSettingApi({
    clientAppId: props.appId,
    ...form,
    configValue: form.configValue || undefined,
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
        <ModalTitle>{{ form.id ? t('common.edit') : t('clientApp.setting.create') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('clientApp.setting.name') }}</Label>
          <Input v-model="form.name" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.setting.key') }}</Label>
          <Input v-model="form.configKey" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.setting.value') }}</Label>
          <Textarea v-model="form.configValue" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.setting.groupId') }}</Label>
          <Input v-model="form.groupId" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.setting.remark') }}</Label>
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
</template>
