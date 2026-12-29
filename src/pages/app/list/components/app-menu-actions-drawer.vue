<script setup lang="ts">
import { ShieldIcon } from '@lucide/vue'
import { shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { AppMenuRow, MenuAdminAction } from '@/services/api/viv.app.api'

import AdminDeleteConfirm from '@/components/admin-delete-confirm.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { deleteMenuActionApi } from '@/services/api/viv.app.api'
import { toastAdminError } from '@/utils/admin'

import AppMenuActionDialog from './app-menu-action-dialog.vue'

const props = defineProps<{
  appId: string
  menu: AppMenuRow | null
}>()

const emit = defineEmits<{
  changed: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()
const formOpen = shallowRef(false)
const editing = shallowRef<MenuAdminAction | null>(null)
const deleteOpen = shallowRef(false)
const deleting = shallowRef<MenuAdminAction | null>(null)

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(row: MenuAdminAction) {
  editing.value = row
  formOpen.value = true
}

function askRemoveAction(row: MenuAdminAction) {
  deleting.value = row
  deleteOpen.value = true
}

async function removeAction() {
  const row = deleting.value
  if (!row)
    return
  deleting.value = null
  try {
    await deleteMenuActionApi({ clientAppId: props.appId, id: row.id })
    toast.success(t('admin.deleteSuccess'))
    emit('changed')
  }
  catch (error) {
    toast.error(toastAdminError(error))
  }
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full gap-0 overflow-hidden p-0 sm:max-w-lg">
      <SheetHeader class="border-b">
        <SheetTitle>{{ menu?.title }} · {{ t('clientApp.menu.actions') }}</SheetTitle>
        <SheetDescription>{{ t('clientApp.menu.actionsHint') }}</SheetDescription>
      </SheetHeader>
      <div class="flex items-center justify-between gap-2 border-b px-4 py-3">
        <p class="text-sm text-muted-foreground">
          {{ menu?.actions?.length ?? 0 }}
        </p>
        <Button size="sm" @click="openCreate">
          {{ t('clientApp.menu.createAction') }}
        </Button>
      </div>
      <div class="flex-1 space-y-2 overflow-y-auto p-4">
        <div
          v-if="!(menu?.actions?.length)"
          class="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-12 text-sm text-muted-foreground"
        >
          <ShieldIcon class="size-8 opacity-60" />
          {{ t('clientApp.menu.emptyActions') }}
        </div>
        <div
          v-for="action in menu?.actions ?? []"
          :key="String(action.id)"
          class="flex items-start justify-between gap-3 rounded-lg border bg-card p-3"
        >
          <div class="min-w-0 space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="truncate font-medium">
                {{ action.name }}
              </p>
              <Badge variant="outline">
                {{ t('clientApp.menu.sort') }} {{ action.sort }}
              </Badge>
              <Badge :variant="action.status === 0 ? 'secondary' : 'outline'">
                {{ action.status === 0 ? t('admin.enabled') : t('admin.disabled') }}
              </Badge>
            </div>
            <p v-if="action.actionCode" class="truncate text-xs text-muted-foreground">
              {{ action.actionCode }}
            </p>
          </div>
          <div class="flex shrink-0 gap-2">
            <Button size="sm" variant="outline" @click="openEdit(action)">
              {{ t('common.edit') }}
            </Button>
            <Button size="sm" variant="outline" @click="askRemoveAction(action)">
              {{ t('common.delete') }}
            </Button>
          </div>
        </div>
      </div>
    </SheetContent>
  </Sheet>

  <AppMenuActionDialog
    v-model:open="formOpen"
    :app-id="appId"
    :menu-id="menu?.id ?? 0"
    :action="editing"
    @saved="emit('changed')"
  />
  <AdminDeleteConfirm v-model:open="deleteOpen" @confirm="removeAction" />
</template>
