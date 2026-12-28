<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/composables/use-auth'

import PrivacyPolicyButton from './privacy-policy-button.vue'
import TermsOfServiceButton from './terms-of-service-button.vue'
import ToForgotPasswordLink from './to-forgot-password-link.vue'

const { t } = useI18n()
const { login, loading, errorMessage } = useAuth()

const userName = ref('')
const password = ref('')
const validationError = ref('')

const displayError = computed(() => validationError.value || errorMessage.value)

async function handleLogin() {
  validationError.value = ''

  if (!userName.value.trim()) {
    validationError.value = t('auth.signIn.usernameRequired')
    return
  }
  if (!password.value) {
    validationError.value = t('auth.signIn.passwordRequired')
    return
  }

  await login(userName.value.trim(), password.value)
}

function handleEnter(event: KeyboardEvent) {
  if (event.isComposing)
    return
  if (!(event.target instanceof HTMLInputElement))
    return
  event.preventDefault()
  void handleLogin()
}
</script>

<template>
  <Card class="w-full max-w-sm sm:min-w-sm">
    <CardHeader>
      <CardTitle class="text-2xl">
        {{ t('login') }}
      </CardTitle>
      <CardDescription>
        {{ t('auth.signIn.description') }}
      </CardDescription>
    </CardHeader>
    <CardContent class="grid gap-4">
      <form class="grid gap-4" novalidate @submit.prevent="handleLogin" @keydown.enter="handleEnter">
        <div class="grid gap-2">
          <Label for="username">
            {{ t('auth.signIn.username') }}
          </Label>
          <Input
            id="username"
            v-model="userName"
            type="tel"
            autocomplete="tel"
            :placeholder="t('auth.signIn.usernamePlaceholder')"
            required
          />
        </div>
        <div class="grid gap-2">
          <div class="flex items-center justify-between">
            <Label for="password">
              {{ t('password') }}
            </Label>
            <ToForgotPasswordLink />
          </div>
          <Input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            required
            placeholder="*********"
          />
        </div>

        <p v-if="displayError" class="text-sm text-destructive" role="alert">
          {{ displayError }}
        </p>

        <Button type="submit" class="w-full" :disabled="loading">
          <Spinner v-if="loading" class="mr-2" />
          {{ t('login') }}
        </Button>
      </form>

      <CardDescription>
        {{ t('auth.signIn.agreementPrefix') }}
        <TermsOfServiceButton />
        {{ t('auth.agreementAnd') }}
        <PrivacyPolicyButton />
      </CardDescription>
    </CardContent>
  </Card>
</template>
