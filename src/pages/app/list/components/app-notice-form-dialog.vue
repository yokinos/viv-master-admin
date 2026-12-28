<script setup lang="ts">
import { useMutation } from '@tanstack/vue-query'
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { AppNoticeListItem } from '@/services/api/viv.app-content.api'

import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { saveNoticeApi } from '@/services/api/viv.app-content.api'
import { defaultTimeRange, fromDateTimeLocal, toastAdminError, toDateTimeLocal } from '@/utils/admin'

const props = defineProps<{
  appId: string
  notice: AppNoticeListItem | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

const form = reactive({
  id: 0 as number | string,
  bindType: 0,
  bindIds: '0',
  title: '',
  content: '',
  coverUrl: '',
  isPopup: false,
  isTop: false,
  startTime: '',
  endTime: '',
  status: 0,
})

watch(() => [open.value, props.notice] as const, ([isOpen, notice]) => {
  if (!isOpen)
    return
  if (notice) {
    Object.assign(form, {
      id: notice.id,
      bindType: notice.bindType,
      bindIds: notice.bindIds,
      title: notice.title,
      content: notice.content ?? '',
      coverUrl: notice.coverUrl ?? '',
      isPopup: notice.isPopup,
      isTop: notice.isTop,
      startTime: toDateTimeLocal(notice.startTime),
      endTime: toDateTimeLocal(notice.endTime),
      status: notice.status,
    })
    return
  }
  const range = defaultTimeRange()
  Object.assign(form, {
    id: 0,
    bindType: 0,
    bindIds: '0',
    title: '',
    content: '',
    coverUrl: '',
    isPopup: false,
    isTop: false,
    startTime: range.startTime,
    endTime: range.endTime,
    status: 0,
  })
})

const saveMutation = useMutation({
  mutationFn: () => saveNoticeApi({
    clientAppId: props.appId,
    ...form,
    bindIds: form.bindType === 0 ? '0' : form.bindIds,
    content: form.content || undefined,
    coverUrl: form.coverUrl || undefined,
    startTime: fromDateTimeLocal(form.startTime),
    endTime: fromDateTimeLocal(form.endTime),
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
        <ModalTitle>{{ form.id ? t('common.edit') : t('clientApp.notice.create') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('clientApp.notice.title') }}</Label>
          <Input v-model="form.title" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.notice.bindType') }}</Label>
          <Select :model-value="String(form.bindType)" @update:model-value="form.bindType = Number($event)">
            <SelectTrigger class="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">
                {{ t('clientApp.notice.global') }}
              </SelectItem>
              <SelectItem value="1">
                {{ t('clientApp.notice.org') }}
              </SelectItem>
              <SelectItem value="2">
                {{ t('clientApp.notice.tenant') }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div v-if="form.bindType !== 0" class="grid gap-1">
          <Label>{{ t('clientApp.notice.bindIds') }}</Label>
          <Input v-model="form.bindIds" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.notice.content') }}</Label>
          <Textarea v-model="form.content" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.notice.coverUrl') }}</Label>
          <Input v-model="form.coverUrl" />
        </div>
        <label class="flex items-center gap-2">
          <Checkbox :model-value="form.isPopup" @update:model-value="form.isPopup = Boolean($event)" />
          {{ t('clientApp.notice.popup') }}
        </label>
        <label class="flex items-center gap-2">
          <Checkbox :model-value="form.isTop" @update:model-value="form.isTop = Boolean($event)" />
          {{ t('clientApp.notice.top') }}
        </label>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.notice.start') }}</Label>
          <Input v-model="form.startTime" type="datetime-local" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.notice.end') }}</Label>
          <Input v-model="form.endTime" type="datetime-local" />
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
