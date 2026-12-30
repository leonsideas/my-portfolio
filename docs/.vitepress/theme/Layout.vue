<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useData, useRoute } from 'vitepress'
import SeiteStart from './seiten/SeiteStart.vue'
import SeiteProjekt from './seiten/SeiteProjekt.vue'
import SeiteCv from './seiten/SeiteCv.vue'
import SeiteKontakt from './seiten/SeiteKontakt.vue'
import SeiteRechtliches from './seiten/SeiteRechtliches.vue'
import { STATION_JAHRE } from './seiten/projekte'
import { useSiteLanguage } from './composables/useSiteLanguage'

const { page } = useData()
const route = useRoute()
const { normalizedPath, localizedPath } = useSiteLanguage()

const projekt = computed(() => {
  const slug = normalizedPath.value.match(/^\/works\/([^/]+)$/)?.[1]
  return slug && slug in STATION_JAHRE ? slug : null
})

// Unbekannte Adressen und /works/ zeigen die Startseite
const seite = computed(() => {
  if (page.value.isNotFound) return SeiteStart
  switch (normalizedPath.value) {
    case '/uebermich': return SeiteCv
    case '/kontakt': return SeiteKontakt
    case '/rechtliches': return SeiteRechtliches
    default: return SeiteStart
  }
})

// Adressen aus früheren Fassungen: /?id=Kilma, /Kilma, /cv und /about
onMounted(() => {
  const name = new URLSearchParams(location.search).get('id') ?? normalizedPath.value.slice(1)
  if (name in STATION_JAHRE) location.replace(localizedPath(`/works/${name}/`))
  else if (name === 'cv' || name === 'about') location.replace(localizedPath('/uebermich'))
})
</script>

<template>
  <SeiteProjekt v-if="projekt" :key="route.path" :slug="projekt" />
  <component :is="seite" v-else :key="route.path" />
</template>
