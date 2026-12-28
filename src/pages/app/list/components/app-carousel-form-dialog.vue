<script setup lang="ts">
import { useMutation } from '@tanstack/vue-query'
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { AppCarouselListItem } from '@/services/api/viv.app-content.api'

import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveCarouselApi } from '@/services/api/viv.app-content.api'
import { defaultTimeRange, fromDateTimeLocal, toastAdminError, toDateTimeLocal } from '@/utils/admin'

const props = defineProps<{
  appId: string
  carousel: AppCarouselListItem | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

const form = reactive({
  id: 0 as number | string,
  title: '',
  imageUrl: '',
  position: 0,
  jumpType: 0,
  jumpId: '',
  startTime: '',
  endTime: '',
  sort: 1,
  status: 0,
  remark: '',
})

watch(() => [open.value, props.carousel] as const, ([isOpen, carousel]) => {
  if (!isOpen)
    return
  if (carousel) {
    Object.assign(form, {
      id: carousel.id,
      title: carousel.title,
      imageUrl: carousel.imageUrl,
      position: carousel.position,
      jumpType: carousel.jumpType,
      jumpId: carousel.jumpId ?? '',
      startTime: toDateTimeLocal(carousel.startTime),
      endTime: toDateTimeLocal(carousel.endTime),
      sort: carousel.sort,
      status: carousel.status,
      remark: carousel.remark ?? '',
    })
    return
  }
  const range = defaultTimeRange()
  Object.assign(form, {
    id: 0,
    title: '',
    imageUrl: '',
    position: 0,
    jumpType: 0,
    jumpId: '',
    startTime: range.startTime,
    endTime: range.endTime,
    sort: 1,
    status: 0,
    remark: '',
  })
})

const saveMutation = useMutation({
  mutationFn: () => saveCarouselApi({
    clientAppId: props.appId,
    ...form,
    jumpId: form.jumpId || undefined,
    remark: form.remark || undefined,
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
        <ModalTitle>{{ form.id ? t('common.edit') : t('clientApp.carousel.create') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('clientApp.carousel.title') }}</Label>
          <Input v-model="form.title" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.carousel.imageUrl') }}</Label>
          <Input v-model="form.imageUrl" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.carousel.position') }}</Label>
          <Input v-model.number="form.position" type="number" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.carousel.jumpId') }}</Label>
          <Input v-model="form.jumpId" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.carousel.sort') }}</Label>
          <Input v-model.number="form.sort" type="number" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.carousel.start') }}</Label>
          <Input v-model="form.startTime" type="datetime-local" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.carousel.end') }}</Label>
          <Input v-model="form.endTime" type="datetime-local" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.carousel.remark') }}</Label>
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
