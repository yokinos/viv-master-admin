<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/composables/use-auth'
import { clearRememberedLogin, readRememberedLogin, writeRememberedLogin } from '@/utils/remember-login'

import PrivacyPolicyButton from './privacy-policy-button.vue'
import TermsOfServiceButton from './terms-of-service-button.vue'
import ToForgotPasswordLink from './to-forgot-password-link.vue'

const { t } = useI18n()
const { login, loading, errorMessage } = useAuth()

const userName = ref('')
const password = ref('')
const rememberPassword = ref(false)
const validationError = ref('')

const displayError = computed(() => validationError.value || errorMessage.value)

onMounted(() => {
  const remembered = readRememberedLogin()
  if (!remembered)
    return
  userName.value = remembered.userName
  password.value = remembered.password
  rememberPassword.value = true
})

watch(rememberPassword, (remember) => {
  if (!remember)
    clearRememberedLogin()
})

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

  const ok = await login(userName.value.trim(), password.value)
  if (!ok)
    return

  if (rememberPassword.value) {
    writeRememberedLogin({
      userName: userName.value.trim(),
      password: password.value,
    })
  }
  else {
    clearRememberedLogin()
  }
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

        <label class="flex items-center gap-2 text-sm">
          <Checkbox
            id="remember-password"
            :model-value="rememberPassword"
            @update:model-value="rememberPassword = Boolean($event)"
          />
          {{ t('auth.signIn.rememberPassword') }}
        </label>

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
