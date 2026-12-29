<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import ConfirmDialog from '@/components/confirm-dialog.vue'

const emit = defineEmits<{
  confirm: []
}>()

const open = defineModel<boolean>('open', { default: false })

const { t } = useI18n()
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    destructive
    :confirm-button-text="t('common.delete')"
    @confirm="emit('confirm')"
  >
    <template #title>
      {{ t('common.delete') }}
    </template>
    <template #description>
      {{ t('admin.deleteConfirm') }}
    </template>
  </ConfirmDialog>
</template>
