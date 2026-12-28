export type IdLike = string | number

export function sameId(left: IdLike | null | undefined, right: IdLike | null | undefined) {
  return left != null && right != null && String(left) === String(right)
}

export function asId(value: IdLike | null | undefined) {
  return value == null ? '' : String(value)
}

export function toggleId(list: IdLike[], id: IdLike, checked: boolean) {
  const next = new Set(list.map(String))
  if (checked)
    next.add(String(id))
  else
    next.delete(String(id))
  return [...next]
}

export function toggleBit(list: number[], bit: number, checked: boolean) {
  const next = new Set(list)
  if (checked)
    next.add(bit)
  else
    next.delete(bit)
  return [...next]
}

export function toDateTimeLocal(value?: string | null) {
  if (!value)
    return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime()))
    return ''
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function fromDateTimeLocal(value: string) {
  if (!value)
    return new Date().toISOString()
  return new Date(value).toISOString()
}

export function toastAdminError(error: unknown) {
  return error instanceof Error && error.message ? error.message : 'Request failed'
}

export function defaultTimeRange() {
  const start = new Date()
  const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000)
  return {
    startTime: toDateTimeLocal(start.toISOString()),
    endTime: toDateTimeLocal(end.toISOString()),
  }
}
