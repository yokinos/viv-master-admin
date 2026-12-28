<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import { BasicPage } from '@/components/global-layout'

const { t } = useI18n()
</script>

<template>
  <BasicPage
    :title="t('placeholder.title')"
    :description="t('placeholder.description')"
  />
</template>
