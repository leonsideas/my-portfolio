<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSiteLanguage } from '../composables/useSiteLanguage'

// ansicht: was die Startseite gerade zeigt (herde = Titel und laufende Tiere, index = Bilder, die Tiere sind weg); sonst leer
defineProps<{ ansicht?: 'herde' | 'index'; cv?: boolean }>()
const emit = defineEmits<{ ansicht: [ziel: 'herde' | 'index'] }>()
const { language, normalizedPath, text, localizedPath, languagePath } = useSiteLanguage()

// Projektseiten liegen als Ordner, ihre Adresse endet mit einem Schrägstrich
const andereSprache = computed(() => languagePath(language.value === 'de' ? 'en' : 'de') + (normalizedPath.value.startsWith('/works') ? '/' : ''))

// Der Hund bellt kurz: Beim ersten Mal rennen die Schafe weg, beim nächsten holt er sie zurück
const bellt = ref(false)
function belle(ansicht?: 'herde' | 'index') {
  if (!ansicht) return // auf den anderen Seiten ist er ein Link zu den Bildern
  bellt.value = true
  window.setTimeout(() => { bellt.value = false }, 520)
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
    <!-- Hütehund: Er steht, solange die Herde da ist, und sitzt, wenn er sie aus dem Bild gebellt hat und die Bilder zu sehen sind -->
    <component
      :is="ansicht ? 'button' : 'a'" class="hund" :type="ansicht ? 'button' : undefined"
      :href="ansicht ? undefined : localizedPath('/') + '#index'"
      :aria-label="ansicht === 'index' ? text('Hütehund: Titel zeigen, Herde zurückholen', 'Sheepdog: show titles, fetch the flock back') : text('Hütehund: Bilder zeigen, Herde wegschicken', 'Sheepdog: show pictures, send the flock away')"
      :class="{ 'ist-laut': bellt }"
      @click="belle(ansicht)"
    >
      <svg viewBox="0 0 48 28" width="48" height="28" aria-hidden="true">
        <path v-if="ansicht === 'index'" class="hund__figur" fill="currentColor" transform="translate(7 0)" d="M4 25.5c-1.6-1-2-2.8-.8-4.2.5 1 1.3 1.5 2.5 1.4.2-4.6 2.2-7.9 5.9-10 2.4-1.5 3.7-3.2 4.2-5.6L16.2 1.5l3.2 2.7c1.9.2 3.3 1.1 4.2 2.7l4.6 2.1c.5 1.3.1 2.2-1.2 2.7-1.5.5-3.1.6-4.8.4-.3 1.9-.7 3.5-1.2 5l.8 8.4h1.8v1.3H18l-.7-5.6-2.3 2.6c-.3 1 .1 1.5 1.2 1.7v1.3H7c-1.2 0-2.2-.4-3-1.3z" />
        <path v-else class="hund__figur" fill="currentColor" d="M3.6 6.2c-1.5 3.4-.4 6.7 2.6 8.2-.2 2.2-1.5 4-1.6 6.2l.7 5.9h2.9l-.3-4.9 3.7-4.1c3 .8 6.3.9 9.2.3l.9 8.7h2.9l.7-9c1.9-1.7 3-3.7 3.3-6 1.7.4 3.3.3 4.9-.1 1.3-.4 1.9-1.3 1.6-2.4l-4.7-2.3c-.7-1.6-1.9-2.5-3.5-2.9L25.6 1l-2 3.9c-1.5 1.9-2.3 3.9-3.9 4.9-3.6.7-7.7.2-11.1 1.1C6 10.8 4.4 9.2 3.6 6.2z" />
        <path class="hund__laut" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M39 4l3-2.6M40.5 8.5l4-.6M39.3 12.8l3.3 1.8" />
      </svg>
    </component>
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
.kopf__nav { display: flex; justify-content: flex-end; gap: 18px; }
.hund { display: flex; align-items: center; justify-self: start; margin: -8px; padding: 8px !important; }
.hund svg { flex: none; overflow: visible; }
.hund__laut { opacity: 0; }
.ist-laut .hund__figur { animation: satz 260ms ease-out 2; }
.ist-laut .hund__laut { animation: laut 260ms steps(1) 2; }
/* Beide Haltungen tragen ein eigenes transform-Attribut, darum bewegt der Satz nur translate */
@keyframes satz { 35% { translate: 1px -3px; } }
@keyframes laut { 15% { opacity: 1; } 75% { opacity: 0; } }
@media (hover: hover) { .hund:hover .hund__laut { opacity: 1; } }
.kopf__nav a:hover, .kopf__nav a[aria-current] { text-decoration: underline; text-underline-offset: 0.2em; }

@media (max-width: 1023px) {
  .kopf__satz { font-size: 14px; }
}
@media (max-width: 700px) {
  .kopf { grid-template-columns: 1fr auto; row-gap: 2px; align-content: center; }
  .kopf__satz { grid-column: 1; grid-row: 2; color: var(--leise); }
  .hund { grid-column: 2; grid-row: 2; justify-self: end; margin-right: -16px; } /* Schnauze schließt mit dem Rand ab */
  .hund svg { width: 43px; height: 25px; }
  .kopf__nav { grid-column: 2; grid-row: 1; gap: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .hund__figur { animation: none !important; }
}
</style>
