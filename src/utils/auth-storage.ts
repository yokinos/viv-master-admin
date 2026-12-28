export interface StoredAuthSession {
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

export const AUTH_STORAGE_KEY = 'viv-auth-session'

function getStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  }
  catch {
    return null
  }
}

export function readAuthSession(): Partial<StoredAuthSession> | null {
  const storage = getStorage()
  if (!storage)
    return null

  try {
    const raw = storage.getItem(AUTH_STORAGE_KEY)
    if (!raw)
      return null
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed as Partial<StoredAuthSession> : null
  }
  catch {
    return null
  }
}

export function writeAuthSession(session: StoredAuthSession) {
  const storage = getStorage()
  if (!storage)
    return

  try {
    storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  }
  catch {
    // 存储不可用（隐私模式 / 配额满）时忽略，内存态仍生效
  }
}

export function clearAuthSessionStorage() {
  const storage = getStorage()
  if (!storage)
    return

  try {
    storage.removeItem(AUTH_STORAGE_KEY)
  }
  catch {
    // ignore
  }
}
