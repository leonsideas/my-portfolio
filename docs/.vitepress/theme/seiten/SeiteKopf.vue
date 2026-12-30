<script setup lang="ts">
import { computed } from 'vue'
import { useSiteLanguage } from '../composables/useSiteLanguage'

// ansicht: was die Startseite gerade zeigt (herde = Titel und laufende Tiere, index = Bilder und Tiere in einer Reihe); sonst leer
defineProps<{ ansicht?: 'herde' | 'index'; cv?: boolean }>()
const emit = defineEmits<{ ansicht: [ziel: 'herde' | 'index'] }>()
const { language, normalizedPath, text, localizedPath, languagePath } = useSiteLanguage()

// Projektseiten liegen als Ordner, ihre Adresse endet mit einem Schrägstrich
const andereSprache = computed(() => languagePath(language.value === 'de' ? 'en' : 'de') + (normalizedPath.value.startsWith('/works') ? '/' : ''))

// Kontakt führt auf jeder Seite nach unten zur Mailadresse
function zumKontakt(e: MouseEvent) {
  const seite = (e.currentTarget as Element).closest('.seite')
  if (!seite) return
  e.preventDefault()
  seite.scrollTo({ top: seite.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  seite.querySelector<HTMLElement>('#kontakt a')?.focus({ preventScroll: true })
}
</script>

<template>
  <header class="kopf">
    <component :is="ansicht ? 'h1' : 'p'" class="kopf__name"><a :href="localizedPath('/')">Leon Albers</a></component>
    <p class="kopf__satz">Multimedia Designer</p>
    <!-- Hirtenpfeife: Ein Pfiff ruft die Herde unter die Bilder, der nächste lässt sie wieder laufen -->
    <component
      :is="ansicht ? 'button' : 'a'" class="pfeife" :type="ansicht ? 'button' : undefined"
      :href="ansicht ? undefined : localizedPath('/') + '#index'"
      :aria-label="ansicht === 'index' ? text('Noch einmal pfeifen: Titel zeigen, Herde laufen lassen', 'Whistle again: show titles, let the flock roam') : undefined"
      :class="{ 'hat-gepfiffen': ansicht === 'index' }"
      @click="ansicht && emit('ansicht', ansicht === 'index' ? 'herde' : 'index')"
    >
      <svg viewBox="0 0 38 24" width="38" height="24" aria-hidden="true">
        <path fill="currentColor" fill-rule="evenodd" d="M2 7.5h17a7.5 7.5 0 1 1-7.1 9.9L10.8 14H2zM19 12.2a2.8 2.8 0 1 0 0 5.6a2.8 2.8 0 0 0 0-5.6z" />
        <path class="pfeife__ton" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M28 6l3.2-3.2M30 11.2l4.6-1.2M23.4 3.6l.9-2.4" />
      </svg>
      <span v-if="ansicht !== 'index'">{{ text('Pfeifen', 'Whistle') }}</span>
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
  height: 52px;
  padding: 0 var(--rand);
  background: #fff;
  box-shadow: 0 -2px #fff;
}
.kopf__name { font-weight: 500 !important; }
.kopf__satz { grid-column: 2 / span 2; }
.kopf__nav { display: flex; gap: 18px; }
.kopf__nav { justify-content: flex-end; }
.pfeife { display: flex; align-items: center; gap: 6px; justify-self: start; margin: -8px; padding: 8px !important; white-space: nowrap; }
.pfeife svg { flex: none; transform-origin: 20px 15px; transition: transform 200ms ease; }
.pfeife__ton { opacity: 0; transition: opacity 160ms ease; }
.pfeife:hover svg { transform: rotate(-8deg); }
.pfeife:hover .pfeife__ton { opacity: 1; }
.pfeife:active svg { transform: rotate(-14deg) scale(1.08); }
.hat-gepfiffen .pfeife__ton { opacity: 1; animation: pfiff 420ms steps(2) 2; }
@keyframes pfiff { from { opacity: 0; } to { opacity: 1; } }
.kopf__nav a:hover, .kopf__nav a[aria-current] { text-decoration: underline; text-underline-offset: 0.2em; }

@media (max-width: 1023px) {
  .kopf__satz { font-size: 14px; }
}
@media (max-width: 700px) {
  .kopf { grid-template-columns: 1fr auto; row-gap: 2px; height: 72px; align-content: center; }
  .kopf__satz { grid-column: 1; grid-row: 2; color: var(--leise); }
  .pfeife { grid-column: 2; grid-row: 2; justify-self: end; }
  .kopf__nav { grid-column: 2; grid-row: 1; }
  .kopf__nav { gap: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .pfeife svg, .pfeife__ton { transition: none; animation: none !important; }
}
</style>
