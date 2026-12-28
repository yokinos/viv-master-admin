<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

defineProps<{
  placeholder: string
}>()

const emit = defineEmits<{
  search: []
  reset: []
}>()

const keywordInput = defineModel<string>({ default: '' })
const { t } = useI18n()
</script>

<template>
  <div class="flex items-center gap-2">
    <Input
      v-model="keywordInput"
      :placeholder="placeholder"
      class="max-w-sm"
      @keydown.enter.prevent="emit('search')"
    />
    <Button type="button" @click="emit('search')">
      {{ t('common.search') }}
    </Button>
    <Button type="button" variant="outline" @click="emit('reset')">
      {{ t('common.reset') }}
    </Button>
  </div>
</template>
