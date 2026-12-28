<script setup lang="ts">
import { useMutation } from '@tanstack/vue-query'
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { AppVersionListItem } from '@/services/api/viv.app.api'

import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { saveAppVersionApi } from '@/services/api/viv.app.api'
import { toastAdminError } from '@/utils/admin'

const props = defineProps<{
  appId: string
  version: AppVersionListItem | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

const form = reactive({
  id: 0 as number | string,
  versionCode: 1,
  version: '',
  updateRemark: '',
  downloadUrl: '',
  updateType: 0,
  status: 0,
})

watch(() => [open.value, props.version] as const, ([isOpen, version]) => {
  if (!isOpen)
    return
  Object.assign(form, version
    ? {
        id: version.id,
        versionCode: version.versionCode,
        version: version.version,
        updateRemark: version.updateRemark ?? '',
        downloadUrl: version.downloadUrl ?? '',
        updateType: version.updateType,
        status: version.status,
      }
    : {
        id: 0,
        versionCode: 1,
        version: '',
        updateRemark: '',
        downloadUrl: '',
        updateType: 0,
        status: 0,
      })
})

const saveMutation = useMutation({
  mutationFn: () => saveAppVersionApi({
    clientAppId: props.appId,
    ...form,
    updateRemark: form.updateRemark || undefined,
    downloadUrl: form.downloadUrl || undefined,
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
        <ModalTitle>{{ form.id ? t('common.edit') : t('clientApp.version.create') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('clientApp.version.version') }}</Label>
          <Input v-model="form.version" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.version.versionCode') }}</Label>
          <Input v-model.number="form.versionCode" type="number" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.version.updateType') }}</Label>
          <Select :model-value="String(form.updateType)" @update:model-value="form.updateType = Number($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">
                {{ t('clientApp.version.optional') }}
              </SelectItem>
              <SelectItem value="1">
                {{ t('clientApp.version.force') }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.columns.status') }}</Label>
          <Select :model-value="String(form.status)" @update:model-value="form.status = Number($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">
                {{ t('clientApp.version.draft') }}
              </SelectItem>
              <SelectItem value="1">
                {{ t('clientApp.version.gray') }}
              </SelectItem>
              <SelectItem value="2">
                {{ t('clientApp.version.full') }}
              </SelectItem>
              <SelectItem value="3">
                {{ t('clientApp.version.offline') }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.version.downloadUrl') }}</Label>
          <Input v-model="form.downloadUrl" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.version.updateRemark') }}</Label>
          <Textarea v-model="form.updateRemark" />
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
