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
    <!-- Weidetor, nur auf der Startseite: Offen laufen die Tiere hinaus und die Bilder erscheinen, beim Schließen kommen sie zurück -->
    <button
      v-if="ansicht" type="button" class="tor" :class="{ 'ist-offen': ansicht === 'index' }"
      :aria-label="ansicht === 'index' ? text('Weidetor schließen: Titel zeigen, Herde hereinholen', 'Close the gate: show titles, bring the flock back') : text('Weidetor öffnen: Bilder zeigen, Herde hinauslassen', 'Open the gate: show pictures, let the flock out')"
      @click="emit('ansicht', ansicht === 'index' ? 'herde' : 'index')"
    >
      <svg viewBox="0 0 44 28" width="44" height="28" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path stroke-width="3.4" d="M4 4v21M40 4v21" />
        <path class="tor__fluegel" stroke-width="1.9" d="M8.5 8.5h27v13h-27zM8.5 15h27M8.5 21.5l27-13" />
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
.tor { display: flex; align-items: center; justify-self: start; margin: -8px; padding: 8px !important; }
.tor svg { flex: none; overflow: visible; }
.tor__fluegel { transform-origin: 6px 15px; transition: transform 520ms cubic-bezier(0.3, 1.3, 0.5, 1); }
.tor.ist-offen .tor__fluegel { transform: scaleX(0.44) skewY(16deg); }
@media (hover: hover) {
  .tor:hover .tor__fluegel { transform: scaleX(0.86) skewY(5deg); }
  .tor.ist-offen:hover .tor__fluegel { transform: scaleX(0.6) skewY(12deg); }
}
.kopf__nav a:hover, .kopf__nav a[aria-current] { text-decoration: underline; text-underline-offset: 0.2em; }

@media (max-width: 1023px) {
  .kopf__satz { font-size: 14px; }
}
@media (max-width: 700px) {
  .kopf { grid-template-columns: 1fr auto; row-gap: 2px; align-content: center; }
  .kopf__satz { grid-column: 1; grid-row: 2; color: var(--leise); }
  .tor { grid-column: 2; grid-row: 2; justify-self: end; margin-right: -10px; } /* Pfosten schließt mit dem Rand ab */
  .tor svg { width: 38px; height: 24px; }
  .kopf__nav { grid-column: 2; grid-row: 1; gap: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .tor__fluegel { transition: none; }
}
</style>
