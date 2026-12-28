<script setup lang="ts">
import { useRouter } from 'vue-router'

import Loading from '@/components/loading.vue'
import { useAdminNav } from '@/composables/use-admin-nav'
import { HOME_PATH } from '@/constants/app'
import { ensureLoginData } from '@/services/session'

const router = useRouter()
const { homePath } = useAdminNav()

await ensureLoginData()
await router.replace(homePath.value || HOME_PATH)
</script>

<template>
  <div class="flex items-center justify-center w-screen h-screen">
    <Loading />
  </div>
</template>

<route lang="yaml">
meta:
  layout: false
</route>
