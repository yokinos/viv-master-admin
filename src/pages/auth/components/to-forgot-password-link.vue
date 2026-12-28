<script setup lang="ts">
import { Button } from '@/components/ui/button'
</script>

<template>
  <Button type="button" variant="link" class="text-muted-foreground" @click="$router.push('/auth/forgot-password')">
    {{ $t('forgotPassword') }}
  </Button>
</template>
