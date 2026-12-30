<script setup lang="ts">
// Projektseite. Inhalte kommen aus works/<Projekt>/index.md.
// Nur das Tier dieses Projekts läuft hier über die Seite.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import './basis.css'
import SeiteKopf from './SeiteKopf.vue'
import SeiteFuss from './SeiteFuss.vue'
import { useSeitenwechsel } from './useSeitenwechsel'
import { vorladen } from './dateien.js'
import { useSiteLanguage } from '../composables/useSiteLanguage'
import { fontClassBySlug } from '../data/projectTypography'
import { useProjekte } from './useProjekte'
import { data as masse } from './masse.data'
import portfolioBild from './bilder/portfolio-website.webp'

const props = defineProps<{ slug: string }>()
const { isEnglish, text } = useSiteLanguage()
const projekte = useProjekte()
const seitenwechsel = useSeitenwechsel()

const texte = import.meta.glob(['../../../works/*/index.md', '../../../en/works/*/index.md'], { eager: true, import: 'default' }) as Record<string, any>
const bilder = import.meta.glob('../../../works/*/*.webp', { eager: true, import: 'default' }) as Record<string, string>

const stelle = computed(() => projekte.value.findIndex(p => p.slug === props.slug))
const projekt = computed(() => projekte.value[stelle.value])
const naechstes = computed(() => projekte.value[(stelle.value + 1) % projekte.value.length])
const fm = computed(() => projekt.value.fm)
const inhalt = computed(() => texte[`../../../${isEnglish.value ? 'en/' : ''}works/${props.slug}/index.md`])
const titel = computed(() => String(fm.value.title ?? props.slug))

type Medium = { art: 'bild' | 'datei' | 'einbettung'; src: string; v: number; text: string; poster?: string }

// Gleiche Reihenfolge wie auf der bisherigen Projektseite: Projektbilder, dann Making-of, dann Videos
const medien = computed<Medium[]>(() => {
  const istBts = (n: string) => /(?:^|[-_])bts[-_.]/i.test(n)
  const namen = Object.keys(bilder)
    .filter(k => k.startsWith(`../../../works/${props.slug}/`))
    .map(k => k.split('/').pop()!)
    .sort()
  const ohneCover = namen.filter(n => n !== 'cover.webp')
  const folge = [...ohneCover.filter(n => !istBts(n)), ...ohneCover.filter(istBts)]
  const zeige = folge.length ? folge : namen
  const unterschriften: string[] = fm.value.imageCaptions ?? []
  const fotos: Medium[] = zeige.map((n, i) => ({
    art: 'bild', src: bilder[`../../../works/${props.slug}/${n}`], v: masse[props.slug]?.[n] ?? 1.5, text: unterschriften[i] ?? '',
  }))
  if (props.slug === 'Portfolio') fotos.push({ art: 'bild', src: portfolioBild, v: 1.778, text: '' })
  const videos: Medium[] = (fm.value.videos ?? []).map((v: any) => {
    const [b, h] = String(v.aspectRatio ?? '16 / 9').split('/').map(Number)
    const datei = /\.(mp4|webm|ogg)$/i.test(v.url)
    return { art: datei ? 'datei' : 'einbettung', src: datei ? withBase(v.url) : v.url, v: b / h, text: v.title ?? '', poster: v.poster && withBase(v.poster) }
  })
  return [...fotos, ...videos]
})

// Zeilen gleicher Höhe: so viele Bilder nebeneinander, bis die Breite gefüllt ist
const ZEILE = 2.1
const zeilen = computed(() => {
  const ergebnis: { medien: Medium[]; rest: number }[] = []
  let zeile: Medium[] = [], summe = 0
  const fertig = () => { if (zeile.length) ergebnis.push({ medien: zeile, rest: Math.max(0, ZEILE - summe) }); zeile = []; summe = 0 }
  for (const m of medien.value) {
    // Breite Medien stehen allein und groß
    if (m.v > 1.7) { fertig(); ergebnis.push({ medien: [m], rest: 0 }); continue }
    zeile.push(m)
    summe += m.v
    if (summe >= ZEILE) fertig()
  }
  fertig()
  return ergebnis
})

const seite = ref<HTMLElement | null>(null)
const flaeche = ref<HTMLElement | null>(null)
const platz = ref<HTMLElement | null>(null)
const bereit = ref(false)
let wiese: any = null
const abbruch = new AbortController()

onMounted(async () => {
  window.setTimeout(() => { document.title = `${titel.value} | Leon Albers` }, 0)
  try {
    vorladen(withBase('/deich/'), props.slug)
    const { starteWiese } = await import('./wiese.js')
    if (abbruch.signal.aborted) return
    wiese = await starteWiese({
      seite: seite.value, flaeche: flaeche.value, plaetze: { [props.slug]: platz.value }, nur: props.slug,
      assets: withBase('/deich/'), abbruch: abbruch.signal,
    })
    bereit.value = !!wiese
  } catch (e) {
    console.error(e) // ohne WebGL bleibt die Seite ohne Tier voll benutzbar
  }
})
onBeforeUnmount(() => { abbruch.abort(); wiese?.stop() })

</script>

<template>
  <div ref="seite" class="seite vp-raw" @click="seitenwechsel">
    <SeiteKopf />

    <main>
      <h1 class="titel" :style="{ '--laenge': slug === 'Stottern' ? 14 : Math.max(8, titel.length) }">
        <img v-if="fm.logo" class="titel__logo" :src="withBase(fm.logo)" :alt="titel" />
        <span v-else :class="fontClassBySlug[slug]">{{ titel }}</span>
      </h1>

      <div class="einstieg">
        <p class="einstieg__daten">{{ projekt.year }}<br />{{ projekt.format }}</p>
        <span ref="platz" class="platz" aria-hidden="true" />
        <p class="einstieg__satz">{{ fm.summary }}</p>
      </div>

      <template v-for="(zeile, i) in zeilen" :key="i">
        <div class="zeile" :class="{ 'zeile--allein': zeile.medien.length === 1 }">
          <figure v-for="m in zeile.medien" :key="m.src" class="medium" :style="{ '--v': m.v }">
            <img v-if="m.art === 'bild'" :src="m.src" :alt="m.text || titel" :loading="i ? 'lazy' : 'eager'" />
            <video v-else-if="m.art === 'datei'" :src="m.src" :poster="m.poster" :aria-label="m.text" controls playsinline preload="none" />
            <iframe v-else :src="m.src" :title="m.text" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen />
            <figcaption v-if="m.text">{{ m.text }}</figcaption>
          </figure>
          <span v-if="zeile.rest" class="zeile__rest" :style="{ '--v': zeile.rest }" />
        </div>
        <!-- Der Text folgt direkt auf das erste Bild -->
        <section v-if="i === 0" class="text">
          <dl class="fakten">
            <div v-if="fm.role"><dt>{{ text('Rolle', 'Role') }}</dt><dd>{{ fm.role }}</dd></div>
            <div v-if="fm.tools?.length"><dt>{{ text('Werkzeuge', 'Tools') }}</dt><dd>{{ fm.tools.join(', ') }}</dd></div>
            <div v-if="fm.website"><dt>Website</dt><dd><a :href="fm.website" target="_blank" rel="noopener noreferrer">{{ fm.website.replace(/^https?:\/\/|\/$/g, '') }}</a></dd></div>
          </dl>
          <component :is="inhalt" class="fliess" />
        </section>
      </template>
      <section v-if="!zeilen.length" class="text">
        <dl class="fakten">
          <div v-if="fm.role"><dt>{{ text('Rolle', 'Role') }}</dt><dd>{{ fm.role }}</dd></div>
          <div v-if="fm.tools?.length"><dt>{{ text('Werkzeuge', 'Tools') }}</dt><dd>{{ fm.tools.join(', ') }}</dd></div>
        </dl>
        <component :is="inhalt" class="fliess" />
      </section>

      <a :href="naechstes.href" class="weiter">
        <span class="weiter__wort">{{ text('Nächstes Projekt', 'Next project') }}</span>
        <span class="weiter__titel">
          <span class="weiter__ruhig">{{ naechstes.title }}</span>
          <span class="weiter__eigen" :class="fontClassBySlug[naechstes.slug]" aria-hidden="true">{{ naechstes.title }}</span>
        </span>
      </a>
    </main>

    <SeiteFuss />
    <div ref="flaeche" class="herde" :class="{ 'ist-bereit': bereit }" aria-hidden="true" />
  </div>
</template>

<style scoped>
/* Die Titelgröße richtet sich nach der Länge, damit jedes Projekt die Breite nutzt. Stottern ist weit gesperrt und zählt länger. */
.seite .titel { padding: 28px var(--rand) 0; font-size: min(12vw, calc(150vw / var(--laenge)), 200px); line-height: 1.02; overflow-wrap: anywhere; }
.titel__logo { display: block; width: min(100%, 760px); height: auto; filter: brightness(0); }

.einstieg { position: relative; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); column-gap: var(--spalte); min-height: 250px; padding: 36px var(--rand) 40px; }
.einstieg__daten { grid-column: 1 / span 2; color: var(--leise); }
.einstieg__satz { grid-column: 3 / -1; font-size: clamp(22px, 2.3vw, 34px); line-height: 1.22; letter-spacing: -0.015em; text-wrap: pretty; }
.einstieg .platz { left: 21%; bottom: 44px; }

.zeile { display: flex; align-items: flex-start; gap: var(--spalte); padding: 0 var(--rand); margin-bottom: 40px; }
.medium, .zeile__rest { flex: var(--v) 1 0; min-width: 0; }
.medium :is(img, video, iframe) { display: block; width: 100%; aspect-ratio: var(--v); border: 0; object-fit: cover; background: #ededeb; }
.medium figcaption { margin-top: 8px; color: var(--leise); font-size: 14px; }

.text { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); column-gap: var(--spalte); padding: 56px var(--rand) 96px; }
.fakten { grid-column: 1 / span 2; display: grid; align-content: start; gap: 18px; max-width: 34ch; }
.fakten dt { color: var(--leise); }
.fakten a { text-decoration: underline; text-underline-offset: 0.2em; }
.fliess { grid-column: 3 / -1; max-width: 36em; font-size: 19px; line-height: 1.5; }
.fliess :deep(:is(h1, h5, .header-anchor)) { display: none; }
.fliess :deep(h2) { margin: 40px 0 6px; font-weight: 500; }
.fliess :deep(h1 + h5 + h2) { margin-top: 0; }
.fliess :deep(p + p) { margin-top: 0.9em; }
.fliess :deep(a) { text-decoration: underline; text-underline-offset: 0.2em; }

.weiter { display: grid; gap: 6px; padding: 72px var(--rand) 140px; }
.weiter__wort { color: var(--leise); }
.weiter__titel { position: relative; justify-self: start; font-size: clamp(34px, 6.6vw, 100px); line-height: 1.05; letter-spacing: -0.035em; }
.weiter__eigen { position: absolute; left: 0; top: 50%; letter-spacing: normal; white-space: nowrap; transform: translateY(-50%); visibility: hidden; }
@media (hover: hover) {
  .weiter:hover .weiter__ruhig { visibility: hidden; }
  .weiter:hover .weiter__eigen { visibility: visible; }
}

@media (max-width: 700px) {
  .einstieg { grid-template-columns: 1fr; padding-top: 16px; padding-bottom: 150px; row-gap: 20px; }
  .einstieg__daten, .einstieg__satz { grid-column: 1; }
  .einstieg .platz { left: 26%; bottom: 28px; }
  .zeile { flex-direction: column; gap: 28px; margin-bottom: 28px; }
  .medium { flex: none; width: 100%; }
  .zeile__rest { display: none; }
  .text { grid-template-columns: 1fr; row-gap: 36px; padding: 28px var(--rand) 56px; }
  .fakten { grid-column: 1; order: 2; }
  .fliess { grid-column: 1; font-size: 17px; }
  .weiter { padding: 40px var(--rand) 88px; }
}
</style>
