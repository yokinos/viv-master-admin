import { describe, expect, it } from 'vitest'

import { fromDateTimeLocal, sameId, toastAdminError, toDateTimeLocal, toggleBit, toggleId } from '../admin'

describe('admin helpers', () => {
  it('compares snowflake ids as strings', () => {
    expect(sameId('9007199254740993', 1)).toBe(false)
    expect(sameId('12', 12)).toBe(true)
  })

  it('toggles ids and permission bits', () => {
    expect(toggleId(['1'], 2, true)).toEqual(['1', '2'])
    expect(toggleId(['1', '2'], '1', false)).toEqual(['2'])
    expect(toggleBit([1], 3, true)).toEqual([1, 3])
    expect(toggleBit([1, 3], 1, false)).toEqual([3])
  })

  it('reads a request error message when present', () => {
    expect(toastAdminError(new Error('denied'))).toBe('denied')
    expect(toastAdminError('nope')).toBe('Request failed')
  })

  it('round-trips datetime-local values', () => {
    const local = toDateTimeLocal('2026-12-28T04:05:00.000Z')
    expect(local).toMatch(/2026-12-2[78]T\d{2}:05/)
    expect(fromDateTimeLocal(local)).toMatch(/Z$/)
  })
})
