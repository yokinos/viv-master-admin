<script setup lang="ts">
import { shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

import type { AppMenuRow, MenuAdminAction, MenuSubPageAdmin } from '@/services/api/viv.app.api'

import { Modal, ModalContent, ModalHeader, ModalTitle } from '@/components/prop-ui/modal'
import { Button } from '@/components/ui/button'
import { deleteMenuActionApi, deleteMenuSubPageApi } from '@/services/api/viv.app.api'
import { toastAdminError } from '@/utils/admin'

import AppMenuActionDialog from './app-menu-action-dialog.vue'
import AppMenuSubPageDialog from './app-menu-sub-page-dialog.vue'

const props = defineProps<{
  appId: string
  menu: AppMenuRow | null
}>()

const emit = defineEmits<{
  changed: []
}>()

const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()
const subPageOpen = shallowRef(false)
const actionOpen = shallowRef(false)
const editingSubPage = shallowRef<MenuSubPageAdmin | null>(null)
const editingAction = shallowRef<MenuAdminAction | null>(null)

function openCreateSubPage() {
  editingSubPage.value = null
  subPageOpen.value = true
}

function openEditSubPage(row: MenuSubPageAdmin) {
  editingSubPage.value = row
  subPageOpen.value = true
}

function openCreateAction() {
  editingAction.value = null
  actionOpen.value = true
}

function openEditAction(row: MenuAdminAction) {
  editingAction.value = row
  actionOpen.value = true
}

async function removeSubPage(row: MenuSubPageAdmin) {
  try {
    await deleteMenuSubPageApi({ clientAppId: props.appId, id: row.id })
    toast.success(t('admin.deleteSuccess'))
    emit('changed')
  }
  catch (error) {
    toast.error(toastAdminError(error))
  }
}

async function removeAction(row: MenuAdminAction) {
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
  <Modal v-model:open="open">
    <ModalContent class="max-h-[80vh] overflow-y-auto sm:max-w-2xl">
      <ModalHeader>
        <ModalTitle>{{ menu?.title }}</ModalTitle>
      </ModalHeader>
      <div class="grid gap-4">
        <div class="flex items-center justify-between">
          <h3 class="font-medium">
            {{ t('clientApp.menu.subPages') }}
          </h3>
          <Button size="sm" @click="openCreateSubPage">
            {{ t('clientApp.menu.createSubPage') }}
          </Button>
        </div>
        <div
          v-for="page in menu?.subPages ?? []"
          :key="String(page.id)"
          class="flex items-center justify-between rounded-md border p-2 text-sm"
        >
          <span>{{ page.title }}</span>
          <div class="flex gap-2">
            <Button size="sm" variant="outline" @click="openEditSubPage(page)">
              {{ t('common.edit') }}
            </Button>
            <Button size="sm" variant="outline" @click="removeSubPage(page)">
              {{ t('common.delete') }}
            </Button>
          </div>
        </div>
        <div class="flex items-center justify-between">
          <h3 class="font-medium">
            {{ t('clientApp.menu.actions') }}
          </h3>
          <Button size="sm" @click="openCreateAction">
            {{ t('clientApp.menu.createAction') }}
          </Button>
        </div>
        <div
          v-for="action in menu?.actions ?? []"
          :key="String(action.id)"
          class="flex items-center justify-between rounded-md border p-2 text-sm"
        >
          <span>{{ action.name }} <span class="text-muted-foreground">{{ action.actionCode }}</span></span>
          <div class="flex gap-2">
            <Button size="sm" variant="outline" @click="openEditAction(action)">
              {{ t('common.edit') }}
            </Button>
            <Button size="sm" variant="outline" @click="removeAction(action)">
              {{ t('common.delete') }}
            </Button>
          </div>
        </div>
      </div>
    </ModalContent>
  </Modal>

  <AppMenuSubPageDialog
    v-model:open="subPageOpen"
    :app-id="appId"
    :menu-id="menu?.id ?? 0"
    :sub-page="editingSubPage"
    @saved="emit('changed')"
  />
  <AppMenuActionDialog
    v-model:open="actionOpen"
    :app-id="appId"
    :menu-id="menu?.id ?? 0"
    :action="editingAction"
    @saved="emit('changed')"
  />
</template>
