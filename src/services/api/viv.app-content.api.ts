import type { IPagedResult, IResponse } from '@/services/types/response.type'

import { apiFetch } from '@/lib/api-client'

export type IdLike = string | number

export interface AppSettingListItem {
  id: IdLike
  clientAppId: IdLike
  groupId: IdLike
  configKey: string
  configValue?: string | null
  name: string
  remark?: string | null
  status: number
}

export interface AppNoticeListItem {
  id: IdLike
  clientAppId: IdLike
  bindType: number
  bindIds: string
  title: string
  content?: string | null
  coverUrl?: string | null
  isPopup: boolean
  isTop: boolean
  startTime: string
  endTime: string
  status: number
}

export interface AppCarouselListItem {
  id: IdLike
  clientAppId: IdLike
  title: string
  imageUrl: string
  position: number
  jumpType: number
  jumpId?: string | null
  startTime: string
  endTime: string
  sort: number
  status: number
  remark?: string | null
}

export interface AppArticleListItem {
  id: IdLike
  clientAppIds: string
  title: string
  content?: string | null
  remark?: string | null
  status: number
}

interface AppPageParams {
  clientAppId: IdLike
  pageIndex: number
  pageSize: number
  keyword?: string
}

export function getSettingPageApi(params: AppPageParams) {
  return apiFetch<IResponse<IPagedResult<AppSettingListItem>>>('/AppContent/getSettingPage', {
    method: 'POST',
    body: params,
  })
}

export function saveSettingApi(params: {
  id: IdLike
  clientAppId: IdLike
  groupId: IdLike
  configKey: string
  configValue?: string
  name: string
  remark?: string
  status: number
}) {
  return apiFetch<IResponse<IdLike>>('/AppContent/saveSetting', {
    method: 'POST',
    body: params,
  })
}

export function deleteSettingApi(params: { clientAppId: IdLike, id: IdLike }) {
  return apiFetch<IResponse<unknown>>('/AppContent/deleteSetting', {
    method: 'POST',
    body: params,
  })
}

export function getNoticePageApi(params: AppPageParams) {
  return apiFetch<IResponse<IPagedResult<AppNoticeListItem>>>('/AppContent/getNoticePage', {
    method: 'POST',
    body: params,
  })
}

export function saveNoticeApi(params: {
  id: IdLike
  clientAppId: IdLike
  bindType: number
  bindIds?: string
  title: string
  content?: string
  coverUrl?: string
  isPopup: boolean
  isTop: boolean
  startTime: string
  endTime: string
  status: number
}) {
  return apiFetch<IResponse<IdLike>>('/AppContent/saveNotice', {
    method: 'POST',
    body: params,
  })
}

export function deleteNoticeApi(params: { clientAppId: IdLike, id: IdLike }) {
  return apiFetch<IResponse<unknown>>('/AppContent/deleteNotice', {
    method: 'POST',
    body: params,
  })
}

export function getCarouselPageApi(params: AppPageParams) {
  return apiFetch<IResponse<IPagedResult<AppCarouselListItem>>>('/AppContent/getCarouselPage', {
    method: 'POST',
    body: params,
  })
}

export function saveCarouselApi(params: {
  id: IdLike
  clientAppId: IdLike
  title: string
  imageUrl: string
  position: number
  jumpType: number
  jumpId?: string
  startTime: string
  endTime: string
  sort: number
  status: number
  remark?: string
}) {
  return apiFetch<IResponse<IdLike>>('/AppContent/saveCarousel', {
    method: 'POST',
    body: params,
  })
}

export function deleteCarouselApi(params: { clientAppId: IdLike, id: IdLike }) {
  return apiFetch<IResponse<unknown>>('/AppContent/deleteCarousel', {
    method: 'POST',
    body: params,
  })
}

export function getArticlePageApi(params: AppPageParams) {
  return apiFetch<IResponse<IPagedResult<AppArticleListItem>>>('/AppContent/getArticlePage', {
    method: 'POST',
    body: params,
  })
}

export function saveArticleApi(params: {
  id: IdLike
  clientAppId: IdLike
  clientAppIds: string
  title: string
  content?: string
  remark?: string
  status: number
}) {
  return apiFetch<IResponse<IdLike>>('/AppContent/saveArticle', {
    method: 'POST',
    body: params,
  })
}

export function deleteArticleApi(params: { clientAppId: IdLike, id: IdLike }) {
  return apiFetch<IResponse<unknown>>('/AppContent/deleteArticle', {
    method: 'POST',
    body: params,
  })
}
