<script setup lang="ts">
import { computed } from 'vue'
import { useSiteLanguage } from '../composables/useSiteLanguage'

// ansicht: was die Startseite gerade zeigt (herde = Titel und laufende Tiere, index = Bilder, die Tiere sind weg); sonst leer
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
    <!-- Umschalter, nur auf der Startseite: zeigt, was der nächste Klick bringt, vier Bilder im Raster oder die Titel einzeln untereinander -->
    <button
      v-if="ansicht" type="button" class="umschalter" :class="{ 'ist-liste': ansicht === 'index' }"
      :aria-label="ansicht === 'index' ? text('Einzeln: Projekte als Titel zeigen', 'Single: show projects as titles') : text('Raster: Projekte als Bilder zeigen', 'Grid: show projects as pictures')"
      @click="emit('ansicht', ansicht === 'index' ? 'herde' : 'index')"
    >
      <svg viewBox="0 0 24 18" width="24" height="18" fill="currentColor" aria-hidden="true">
        <rect width="11" height="8" /><rect x="13" width="11" height="8" /><rect y="10" width="11" height="8" /><rect x="13" y="10" width="11" height="8" />
      </svg>
    </button>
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
.umschalter { display: flex; align-items: center; justify-self: start; margin: -12px; padding: 12px !important; }
.umschalter svg { flex: none; overflow: visible; }
/* Die vier Felder ziehen sich zu vier Zeilen auseinander, unterschiedlich lang wie die Titel */
.umschalter rect { transform-box: fill-box; transform-origin: 0 0; transition: transform 420ms cubic-bezier(0.6, 0, 0.15, 1); }
.ist-liste rect:nth-child(1) { transform: scale(1.455, 0.375); }
.ist-liste rect:nth-child(2) { transform: translate(-13px, 5px) scale(2.182, 0.375); }
.ist-liste rect:nth-child(3) { transform: scale(1.182, 0.375); }
.ist-liste rect:nth-child(4) { transform: translate(-13px, 5px) scale(1.818, 0.375); }
@media (hover: hover) {
  .umschalter:hover { opacity: 0.55; }
}
.kopf__nav a:hover, .kopf__nav a[aria-current] { text-decoration: underline; text-underline-offset: 0.2em; }

@media (max-width: 1023px) {
  .kopf__satz { font-size: 14px; }
}
@media (max-width: 700px) {
  .kopf { grid-template-columns: 1fr auto; row-gap: 2px; align-content: center; }
  .kopf__satz { grid-column: 1; grid-row: 2; color: var(--leise); }
  .umschalter { grid-column: 2; grid-row: 2; justify-self: end; }
  .kopf__nav { grid-column: 2; grid-row: 1; gap: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .umschalter rect { transition: none; }
}
</style>
