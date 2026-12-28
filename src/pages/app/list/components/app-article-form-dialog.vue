<script setup lang="ts">
import { useMutation } from '@tanstack/vue-query'
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { AppArticleListItem } from '@/services/api/viv.app-content.api'

import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { saveArticleApi } from '@/services/api/viv.app-content.api'
import { toastAdminError } from '@/utils/admin'

const props = defineProps<{
  appId: string
  article: AppArticleListItem | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

const form = reactive({
  id: 0 as number | string,
  clientAppIds: '',
  title: '',
  content: '',
  remark: '',
  status: 0,
})

watch(() => [open.value, props.article, props.appId] as const, ([isOpen, article, appId]) => {
  if (!isOpen)
    return
  Object.assign(form, article
    ? {
        id: article.id,
        clientAppIds: article.clientAppIds,
        title: article.title,
        content: article.content ?? '',
        remark: article.remark ?? '',
        status: article.status,
      }
    : {
        id: 0,
        clientAppIds: appId,
        title: '',
        content: '',
        remark: '',
        status: 0,
      })
})

const saveMutation = useMutation({
  mutationFn: () => saveArticleApi({
    clientAppId: props.appId,
    ...form,
    content: form.content || undefined,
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
        <ModalTitle>{{ form.id ? t('common.edit') : t('clientApp.article.create') }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-3">
        <div class="grid gap-1">
          <Label>{{ t('clientApp.article.title') }}</Label>
          <Input v-model="form.title" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.article.appIds') }}</Label>
          <Input v-model="form.clientAppIds" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.article.content') }}</Label>
          <Textarea v-model="form.content" />
        </div>
        <div class="grid gap-1">
          <Label>{{ t('clientApp.article.remark') }}</Label>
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
