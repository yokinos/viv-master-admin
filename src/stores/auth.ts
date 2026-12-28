import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import type { LoginOutput } from '@/services/api/viv.account.api'
import type { LoginDataOutput, LoginUserInfo } from '@/services/api/viv.user.api'

import { APP_KEY } from '@/constants/app-config'
import { clearAuthSessionStorage, readAuthSession, writeAuthSession } from '@/utils/auth-storage'

export interface AuthSessionState {
  accessToken: string
  refreshToken: string
  accessTokenExpires: string
  refreshTokenExpires: string
  userId: string
  userName: string
  name: string
  nickName: string
  avatarUrl: string
  phone: string
  userType: number
  appKey: string
}

function createDefaultSession(): AuthSessionState {
  return {
    accessToken: '',
    refreshToken: '',
    accessTokenExpires: '',
    refreshTokenExpires: '',
    userId: '',
    userName: '',
    name: '',
    nickName: '',
    avatarUrl: '',
    phone: '',
    userType: 0,
    appKey: APP_KEY,
  }
}

function restoreSession(): AuthSessionState {
  const defaults = createDefaultSession()
  const stored = readAuthSession()
  if (!stored)
    return defaults

  return {
    ...defaults,
    ...stored,
    userId: stored.userId == null ? '' : String(stored.userId),
    userType: typeof stored.userType === 'number' ? stored.userType : defaults.userType,
    appKey: stored.appKey || defaults.appKey,
  }
}

export const useAuthStore = defineStore('auth', () => {
  const session = ref<AuthSessionState>(restoreSession())
  const loginData = ref<LoginDataOutput | null>(null)

  const isLogin = computed(() => Boolean(session.value.accessToken || session.value.refreshToken))
  const accessToken = computed(() => session.value.accessToken)
  const refreshToken = computed(() => session.value.refreshToken)
  const userId = computed(() => session.value.userId)
  const userName = computed(() => session.value.userName)
  const userType = computed(() => session.value.userType)
  const appKey = computed(() => session.value.appKey)
  const name = computed(() => session.value.name)
  const nickName = computed(() => session.value.nickName)
  const avatarUrl = computed(() => session.value.avatarUrl)
  const phone = computed(() => session.value.phone)

  function persist() {
    writeAuthSession(session.value)
  }

  /**
   * 登录成功或刷新令牌后写入会话。userName 仅在登录时由表单传入，刷新时保留原值。
   */
  function setSession(output: Partial<LoginOutput>, userName?: string) {
    session.value = {
      ...session.value,
      accessToken: output.accessToken ?? '',
      refreshToken: output.refreshToken ?? session.value.refreshToken,
      accessTokenExpires: output.accessTokenExpires ?? '',
      refreshTokenExpires: output.refreshTokenExpires ?? '',
      userId: output.userId == null ? session.value.userId : String(output.userId),
      userName: userName || session.value.userName,
      name: output.name ?? session.value.name,
      nickName: output.nickName ?? session.value.nickName,
      avatarUrl: output.avatarUrl ?? session.value.avatarUrl,
      phone: output.phone ?? session.value.phone,
      userType: session.value.userType,
      appKey: session.value.appKey || APP_KEY,
    }
    persist()
  }

  function clearSession() {
    session.value = createDefaultSession()
    loginData.value = null
    clearAuthSessionStorage()
  }

  function setLoginData(data: LoginDataOutput | null) {
    loginData.value = data
    if (data?.user)
      applyLoginUser(data.user)
  }

  function applyLoginUser(user: LoginUserInfo) {
    session.value = {
      ...session.value,
      userId: user.userId == null ? session.value.userId : String(user.userId),
      userName: user.userName || session.value.userName,
      name: user.userName || session.value.name,
      nickName: user.nickname ?? session.value.nickName,
      avatarUrl: user.avatarUrl ?? session.value.avatarUrl,
      phone: user.phone ?? session.value.phone,
      userType: typeof user.userType === 'number' ? user.userType : session.value.userType,
    }
    persist()
  }

  return {
    session,
    loginData,
    isLogin,
    accessToken,
    refreshToken,
    userId,
    userName,
    userType,
    appKey,
    name,
    nickName,
    avatarUrl,
    phone,
    setSession,
    clearSession,
    setLoginData,
    applyLoginUser,
  }
})
