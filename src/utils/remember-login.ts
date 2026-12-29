export interface RememberedLogin {
  userName: string
  password: string
}

export const REMEMBER_LOGIN_KEY = 'viv-remember-login'

function getStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  }
  catch {
    return null
  }
}

export function readRememberedLogin(): RememberedLogin | null {
  const storage = getStorage()
  if (!storage)
    return null

  try {
    const raw = storage.getItem(REMEMBER_LOGIN_KEY)
    if (!raw)
      return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object')
      return null

    const userName = 'userName' in parsed ? parsed.userName : ''
    const password = 'password' in parsed ? parsed.password : ''
    if (typeof userName !== 'string' || typeof password !== 'string')
      return null
    if (!userName || !password)
      return null

    return { userName, password }
  }
  catch {
    return null
  }
}

export function writeRememberedLogin(credentials: RememberedLogin) {
  const storage = getStorage()
  if (!storage)
    return

  try {
    storage.setItem(REMEMBER_LOGIN_KEY, JSON.stringify({
      userName: credentials.userName,
      password: credentials.password,
    }))
  }
  catch {
    // 存储不可用时忽略，不影响本次登录
  }
}

export function clearRememberedLogin() {
  const storage = getStorage()
  if (!storage)
    return

  try {
    storage.removeItem(REMEMBER_LOGIN_KEY)
  }
  catch {
    // ignore
  }
}
