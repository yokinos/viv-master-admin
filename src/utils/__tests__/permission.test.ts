import { describe, expect, it } from 'vitest'

import { collectActionCodes, hasAction } from '../permission'

describe('permission helpers', () => {
  const buttonList = [
    {
      menuId: 112,
      buttons: [
        { actionCode: 'user:add' },
        { actionCode: 'user:edit' },
      ],
    },
  ]

  it('collects action codes from the login button list', () => {
    expect([...collectActionCodes(buttonList)]).toEqual(['user:add', 'user:edit'])
  })

  it('checks a single action code', () => {
    expect(hasAction(buttonList, 'user:add')).toBe(true)
    expect(hasAction(buttonList, 'user:role')).toBe(false)
    expect(hasAction(null, 'user:add')).toBe(false)
  })
})
