<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { usePermission } from '@/composables/use-permission'
import { getAppApi } from '@/services/api/viv.app.api'

import AppArticlePanel from './app-article-panel.vue'
import AppCarouselPanel from './app-carousel-panel.vue'
import AppMenuPanel from './app-menu-panel.vue'
import AppNoticePanel from './app-notice-panel.vue'
import AppSettingPanel from './app-setting-panel.vue'
import AppVersionPanel from './app-version-panel.vue'

const props = defineProps<{ appId: string }>()

const { t } = useI18n()
const { can } = usePermission()
const router = useRouter()
const tab = shallowRef('menu')

const appQuery = useQuery({
  queryKey: computed(() => ['app-detail', props.appId]),
  queryFn: () => getAppApi(props.appId),
})

const appName = computed(() => appQuery.data.value?.data.name || props.appId)
const availableTabs = computed(() => [
  can('app:menu') ? 'menu' : '',
  can('app:version') ? 'version' : '',
  can('app:setting') ? 'setting' : '',
  can('app:notice') ? 'notice' : '',
  can('app:carousel') ? 'carousel' : '',
  can('app:article') ? 'article' : '',
].filter(Boolean))

watch(availableTabs, (tabs) => {
  if (tabs.length && !tabs.includes(tab.value))
    tab.value = tabs[0]!
}, { immediate: true })
</script>

<template>
  <BasicPage
    :title="appName"
    :description="t('clientApp.description')"
    sticky
  >
    <template #actions>
      <Button variant="outline" @click="router.push({ path: '/app/list' })">
        {{ t('admin.back') }}
      </Button>
    </template>

    <Tabs v-model="tab">
      <TabsList>
        <TabsTrigger v-if="can('app:menu')" value="menu">
          {{ t('clientApp.tabs.menu') }}
        </TabsTrigger>
        <TabsTrigger v-if="can('app:version')" value="version">
          {{ t('clientApp.tabs.version') }}
        </TabsTrigger>
        <TabsTrigger v-if="can('app:setting')" value="setting">
          {{ t('clientApp.tabs.setting') }}
        </TabsTrigger>
        <TabsTrigger v-if="can('app:notice')" value="notice">
          {{ t('clientApp.tabs.notice') }}
        </TabsTrigger>
        <TabsTrigger v-if="can('app:carousel')" value="carousel">
          {{ t('clientApp.tabs.carousel') }}
        </TabsTrigger>
        <TabsTrigger v-if="can('app:article')" value="article">
          {{ t('clientApp.tabs.article') }}
        </TabsTrigger>
      </TabsList>

      <TabsContent v-if="can('app:menu')" value="menu">
        <AppMenuPanel v-if="tab === 'menu'" :app-id="appId" />
      </TabsContent>
      <TabsContent v-if="can('app:version')" value="version">
        <AppVersionPanel v-if="tab === 'version'" :app-id="appId" />
      </TabsContent>
      <TabsContent v-if="can('app:setting')" value="setting">
        <AppSettingPanel v-if="tab === 'setting'" :app-id="appId" />
      </TabsContent>
      <TabsContent v-if="can('app:notice')" value="notice">
        <AppNoticePanel v-if="tab === 'notice'" :app-id="appId" />
      </TabsContent>
      <TabsContent v-if="can('app:carousel')" value="carousel">
        <AppCarouselPanel v-if="tab === 'carousel'" :app-id="appId" />
      </TabsContent>
      <TabsContent v-if="can('app:article')" value="article">
        <AppArticlePanel v-if="tab === 'article'" :app-id="appId" />
      </TabsContent>
    </Tabs>
  </BasicPage>
</template>
