<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSiteLanguage } from '../composables/useSiteLanguage'

// ansicht: was die Startseite gerade zeigt (herde = Titel und laufende Tiere, index = Bilder, die Tiere sind weg); sonst leer
defineProps<{ ansicht?: 'herde' | 'index'; cv?: boolean }>()
const emit = defineEmits<{ ansicht: [ziel: 'herde' | 'index'] }>()
const { language, normalizedPath, text, localizedPath, languagePath } = useSiteLanguage()

// Projektseiten liegen als Ordner, ihre Adresse endet mit einem Schrägstrich
const andereSprache = computed(() => languagePath(language.value === 'de' ? 'en' : 'de') + (normalizedPath.value.startsWith('/works') ? '/' : ''))

// Jeder Klick läutet einmal; der neue Schlüssel startet die Bewegung von vorn
const gelaeutet = ref(0)
function laeute(ansicht?: 'herde' | 'index') {
  gelaeutet.value++
  emit('ansicht', ansicht === 'index' ? 'herde' : 'index')
}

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
    <!-- Schafsglocke, nur auf der Startseite: Beim Läuten laufen die Tiere hinaus und die Bilder erscheinen, beim nächsten Mal kommen sie zurück -->
    <button
      v-if="ansicht" type="button" class="glocke"
      :aria-label="ansicht === 'index' ? text('Glocke läuten: Titel zeigen, Herde hereinholen', 'Ring the bell: show titles, bring the flock back') : text('Glocke läuten: Bilder zeigen, Herde hinausschicken', 'Ring the bell: show pictures, send the flock out')"
      @click="laeute(ansicht)"
    >
      <svg :key="gelaeutet" :class="{ laeutet: gelaeutet }" viewBox="0 0 32 28" width="36" height="31.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path class="glocke__kloeppel" fill="currentColor" stroke="none" d="M13.2 23.8a2.8 2.8 0 0 0 5.6 0z" />
        <path stroke-width="1.8" d="M12.8 7.2V5.4a3.2 3.2 0 0 1 6.4 0v1.8" />
        <path fill="currentColor" stroke="none" d="M12.4 7.6h7.2c1.7 0 2.9 1 3.2 2.7.6 3.7 1.5 6.9 3.2 10H6c1.7-3.1 2.6-6.3 3.2-10 .3-1.7 1.5-2.7 3.2-2.7z" />
        <path stroke-width="2" d="M5.4 21.7h21.2" />
        <path stroke="#fff" stroke-width="1.3" d="M12.3 11c-.4 2.4-.9 4.5-1.7 6.6" />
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
.glocke { display: flex; align-items: center; justify-self: start; margin: -8px; padding: 8px !important; }
.glocke svg { flex: none; overflow: visible; transform-origin: 50% 12%; }
.glocke__kloeppel { transform-origin: 16px 8px; }
.laeutet { animation: laeuten 1100ms ease-in-out; }
.laeutet .glocke__kloeppel { animation: kloeppel 1100ms ease-in-out; }
@media (hover: hover) {
  .glocke svg { transition: transform 260ms cubic-bezier(0.3, 1.3, 0.5, 1); }
  .glocke:hover svg { transform: rotate(-9deg); }
}
@keyframes laeuten {
  14% { transform: rotate(20deg); }
  32% { transform: rotate(-16deg); }
  50% { transform: rotate(11deg); }
  67% { transform: rotate(-7deg); }
  83% { transform: rotate(3deg); }
}
@keyframes kloeppel {
  20% { transform: rotate(-16deg); }
  38% { transform: rotate(14deg); }
  56% { transform: rotate(-10deg); }
  74% { transform: rotate(6deg); }
}
.kopf__nav a:hover, .kopf__nav a[aria-current] { text-decoration: underline; text-underline-offset: 0.2em; }

@media (max-width: 1023px) {
  .kopf__satz { font-size: 14px; }
}
@media (max-width: 700px) {
  .kopf { grid-template-columns: 1fr auto; row-gap: 2px; align-content: center; }
  .kopf__satz { grid-column: 1; grid-row: 2; color: var(--leise); }
  .glocke { grid-column: 2; grid-row: 2; justify-self: end; margin-right: -12px; } /* Glocke schließt mit dem Rand ab */
  .glocke svg { width: 29px; height: 25.4px; }
  .kopf__nav { grid-column: 2; grid-row: 1; gap: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .glocke svg { transition: none; }
  .laeutet, .laeutet .glocke__kloeppel { animation: none; }
}
</style>
