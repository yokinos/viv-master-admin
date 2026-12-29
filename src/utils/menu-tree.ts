import type { AppMenuRow } from '@/services/api/viv.app.api'

export interface MenuTreeRow extends AppMenuRow {
  depth: number
}

function compareMenu(left: AppMenuRow, right: AppMenuRow) {
  if (left.sort !== right.sort)
    return left.sort - right.sort
  return String(left.id).localeCompare(String(right.id), undefined, { numeric: true })
}

export function flattenMenuTree(rows: AppMenuRow[]): MenuTreeRow[] {
  const byId = new Map(rows.map(row => [String(row.id), row]))
  const children = new Map<string, AppMenuRow[]>()
  const roots: AppMenuRow[] = []

  for (const row of rows) {
    const parentId = String(row.parentId ?? 0)
    if (parentId !== '0' && byId.has(parentId)) {
      const siblings = children.get(parentId) ?? []
      siblings.push(row)
      children.set(parentId, siblings)
    }
    else {
      roots.push(row)
    }
  }

  const result: MenuTreeRow[] = []

  function walk(nodes: AppMenuRow[], depth: number) {
    for (const node of [...nodes].sort(compareMenu)) {
      result.push({ ...node, depth })
      walk(children.get(String(node.id)) ?? [], depth + 1)
    }
  }

  walk(roots, 0)
  return result
}
