/**
 * 后端 VivApiResult 统一信封：{ traceId, code, message, data }。
 * code 为 2xx 表示成功，其余见后端 ApiResultCode。
 * extra / success 仅兼容模板里遗留的 mock 数据结构。
 */
export interface IResponse<T = unknown, E = Record<string, any>> {
  traceId?: string
  data: T
  extra?: E
  code: number
  message: string
  success?: boolean
}

/**
 * 后端 VivApiPagedRequest 的分页入参。
 */
export interface IPaginationRequestQuery {
  pageIndex?: number
  pageSize?: number
}

export type IRequestQuery<T extends Record<string, any>> = {
  pageIndex?: number
  pageSize?: number
} & {
  [K in keyof T]?: T[K]
}

/**
 * 后端 PagedList<T> 分页结果。
 * 注意：后端 long 会被序列化为字符串，TotalCount 为 string | number 均可能。
 */
export interface IPagedResult<T> {
  pageIndex: number
  pageSize: number
  totalPages: number
  totalCount: number | string
  isHaveFrontPage: boolean
  isHaveNextPage: boolean
  items: T[]
}
