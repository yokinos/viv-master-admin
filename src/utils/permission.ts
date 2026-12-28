import type { ButtonAuthItem } from '@/services/api/viv.user.api'

export function collectActionCodes(buttonList: ButtonAuthItem[] | null | undefined) {
  const codes = new Set<string>()
  for (const item of buttonList ?? []) {
    for (const button of item.buttons ?? []) {
      if (button.actionCode)
        codes.add(button.actionCode)
    }
  }
  return codes
}

export function hasAction(buttonList: ButtonAuthItem[] | null | undefined, actionCode: string) {
  return collectActionCodes(buttonList).has(actionCode)
}
