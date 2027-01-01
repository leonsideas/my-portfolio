<script setup lang="ts">
import { computed } from 'vue'
import { useSiteLanguage } from '../composables/useSiteLanguage'

// ansicht: was die Startseite gerade zeigt (herde = Titel, index = Bilder im Raster); sonst leer
defineProps<{ ansicht?: 'herde' | 'index'; cv?: boolean }>()
const emit = defineEmits<{ ansicht: [ziel: 'herde' | 'index'] }>()
const { language, normalizedPath, text, localizedPath, languagePath } = useSiteLanguage()

// Projektseiten liegen als Ordner, ihre Adresse endet mit einem Schrägstrich
const andereSprache = computed(() => languagePath(language.value === 'de' ? 'en' : 'de') + (normalizedPath.value.startsWith('/works') ? '/' : ''))

// Kontakt führt auf jeder Seite nach unten zur Mailadresse
function zumKontakt(e: MouseEvent) {
  e.preventDefault()
  window.scrollTo({ top: document.documentElement.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  document.querySelector<HTMLElement>('#kontakt a')?.focus({ preventScroll: true })
}
</script>

<template>
  <header class="kopf">
    <component :is="ansicht ? 'h1' : 'p'" class="kopf__name"><a :href="localizedPath('/')">Leon Albers</a></component>
    <p class="kopf__satz">Multimedia Designer</p>
    <!-- Umschalter, nur auf der Startseite: links die Titel einzeln untereinander, rechts die Bilder im Raster. Das Ausgewählte ist schwarz -->
    <div v-if="ansicht" class="umschalter" role="group" :aria-label="text('Ansicht', 'View')">
      <button type="button" :aria-pressed="ansicht === 'herde'" :aria-label="text('Einzeln: Projekte als Titel', 'Single: projects as titles')" @click="ansicht !== 'herde' && emit('ansicht', 'herde')">
        <svg viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M0 .5h13M0 5.5h20M0 10.5h11M0 15.5h17" />
        </svg>
      </button>
      <button type="button" :aria-pressed="ansicht === 'index'" :aria-label="text('Raster: Projekte als Bilder', 'Grid: projects as pictures')" @click="ansicht !== 'index' && emit('ansicht', 'index')">
        <svg viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M.5 .5h8v6h-8zM11.5 .5h8v6h-8zM.5 9.5h8v6h-8zM11.5 9.5h8v6h-8z" />
        </svg>
      </button>
    </div>
    <nav class="kopf__nav">
      <a :href="localizedPath('/uebermich')" :aria-current="cv ? 'page' : undefined">CV</a>
      <a href="#kontakt" @click="zumKontakt">{{ text('Kontakt', 'Contact') }}</a>
      <a :href="andereSprache" :aria-label="language === 'de' ? 'English' : 'Deutsch'">{{ language === 'de' ? 'EN' : 'DE' }}</a>
    </nav>
  </header>
</template>

<style scoped>
.kopf {
  position: sticky;
  top: 0;
  z-index: 5;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  column-gap: var(--spalte);
  align-items: center;
  height: var(--kopf);
  padding: 0 var(--rand);
  background: #fff;
  box-shadow: 0 -2px #fff;
}
.kopf__name { font-weight: 500 !important; }
.kopf__satz { grid-column: 2 / span 2; }
.kopf__nav { grid-column: 5; display: flex; justify-content: flex-end; gap: 18px; }
.umschalter { display: flex; justify-self: start; margin: -12px -8px; }
.umschalter button { display: flex; padding: 12px 8px; color: #b0b0b0; transition: color 200ms ease; }
.umschalter button[aria-pressed="true"] { color: var(--tinte); cursor: default; }
.umschalter svg { flex: none; }
@media (hover: hover) {
  .umschalter button[aria-pressed="false"]:hover { color: var(--leise); }
}
.kopf__nav a:hover, .kopf__nav a[aria-current] { text-decoration: underline; text-underline-offset: 0.2em; }

@media (max-width: 1023px) {
  .kopf__satz { font-size: 14px; }
}
@media (max-width: 700px) {
  .kopf { grid-template-columns: 1fr auto; row-gap: 2px; align-content: center; }
  .kopf__satz { grid-column: 1; grid-row: 2; color: var(--leise); }
  .umschalter { grid-column: 2; grid-row: 2; justify-self: end; margin-block: -4px -12px; }
  .umschalter button { padding-top: 4px; } /* das Menü darüber bleibt frei */
  .kopf__nav { grid-column: 2; grid-row: 1; gap: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .umschalter button { transition: none; }
}
</style>
