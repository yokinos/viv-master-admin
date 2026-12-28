/**
 * 前端 API 版本号，通过请求头 x-viv-version 携带（后端已不要求请求体必传）。
 */
export const API_VERSION = 1000

/**
 * API 版本请求头名称（沿用后端 x-viv-* 请求头风格）。
 */
export const API_VERSION_HEADER = 'x-viv-version'

/**
 * EmUserType.Master = 0，运营平台用户。
 */
export const USER_TYPE_MASTER = 0

/**
 * 后端统一信封的成功状态码区间（2xx 为成功类）。
 */
export function isSuccessCode(code: number) {
  return code >= 200 && code < 300
}

/**
 * 鉴权相关业务码：TokenEmpty(-400) / TokenInvalid(-401) / TokenExpired(-402) / TokenKickOut(-403)。
 */
export function isAuthErrorCode(code: number) {
  return code <= -400 && code > -500
}
