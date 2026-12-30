<script setup lang="ts">
// CV-Seite (/uebermich).
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import './basis.css'
import SeiteKopf from './SeiteKopf.vue'
import SeiteFuss from './SeiteFuss.vue'
import { useSeitenwechsel } from './useSeitenwechsel'
import { vorladen } from './dateien.js'
import { useSiteLanguage } from '../composables/useSiteLanguage'

const { text } = useSiteLanguage()
const seitenwechsel = useSeitenwechsel()

const abschnitte = computed(() => [
  {
    titel: text('Berufserfahrung', 'Experience'),
    eintraege: [
      { zeit: text('Seit 2021', 'Since 2021'), name: 'manymany motion GmbH', zeilen: [text('Motion Designer – Konzeption & digitale Medien', 'Motion Designer – Concept Development & Digital Media')] },
    ],
  },
  {
    titel: text('Ausbildung', 'Education'),
    eintraege: [
      { zeit: text('Seit 2023', 'Since 2023'), name: text('HfK Bremen', 'University of the Arts Bremen'), zeilen: [text('Digitale Medien (B.A.)', 'Digital Media (B.A.)')] },
      { zeit: '2018–2021', name: text('Mediengestalter', 'Media Design'), zeilen: [text('Konzeption & Visualisierung, Ausbildung', 'Concept & Visualisation, vocational training')] },
    ],
  },
  {
    titel: text('Ausstellungen', 'Exhibitions'),
    eintraege: [
      {
        zeit: text('2.–5. November 2026', '2–5 November 2026'), name: 'BINOMIALS', link: 'https://www.9isdsc.csic.es/binomials/',
        zeilen: [
          'Barcelona',
          text('Gruppenausstellung im Rahmen des 9th International Symposium on Deep-Sea Corals.', 'Group exhibition as part of the 9th International Symposium on Deep-Sea Corals.'),
          text('Mein Beitrag war:', 'I exhibited:') + ' REEFRESH – MAYBE NEXT TIME.',
        ],
      },
      {
        zeit: '2019', name: 'Local Dreamer',
        zeilen: [
          text('Nordenham, Einzelausstellung', 'Nordenham, solo exhibition'),
          text('Gezeigt wurden vor allem Gemälde auf Leinwand, Fotografien und grafisch bearbeitete Arbeiten.', 'Featuring paintings on canvas, photography and digitally altered works.'),
        ],
      },
    ],
  },
])

const seite = ref<HTMLElement | null>(null)
const flaeche = ref<HTMLElement | null>(null)
const platz = ref<HTMLElement | null>(null)
const bereit = ref(false)
let wiese: any = null
const abbruch = new AbortController()

onMounted(async () => {
  window.setTimeout(() => { document.title = 'CV | Leon Albers' }, 0)
  try {
    vorladen(withBase('/deich/'), 'Portfolio')
    const { starteWiese } = await import('./wiese.js')
    if (abbruch.signal.aborted) return
    // Das Portfolio-Schaf steht für die eigene Person
    wiese = await starteWiese({
      seite: seite.value, flaeche: flaeche.value, plaetze: { Portfolio: platz.value }, nur: 'Portfolio',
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
    <SeiteKopf cv />

    <main class="cv">
      <h1 class="cv__satz">
        {{ text(
          'Leon Albers ist Gestalter für digitale Medien in Bremen. Er arbeitet multimedial: mit Film, Animation, Code, KI und interaktiven Installationen. Aus Ideen werden so Geschichten, die man sehen, hören und ausprobieren kann.',
          'Leon Albers is a digital media designer based in Bremen. He works across media: film, animation, code, AI and interactive installations. Ideas become stories you can see, hear and try out for yourself.'
        ) }}
      </h1>
      <div class="cv__wiese"><span ref="platz" class="platz" aria-hidden="true" /></div>

      <section v-for="a in abschnitte" :key="a.titel" class="teil">
        <h2>{{ a.titel }}</h2>
        <ul>
          <li v-for="e in a.eintraege" :key="e.name" class="eintrag">
            <p class="eintrag__zeit">{{ e.zeit }}</p>
            <div>
              <p><a v-if="e.link" :href="e.link" target="_blank" rel="noopener noreferrer">{{ e.name }}</a><template v-else>{{ e.name }}</template></p>
              <p v-for="z in e.zeilen" :key="z" class="eintrag__zeile">{{ z }}</p>
            </div>
          </li>
        </ul>
      </section>
    </main>

    <SeiteFuss />
    <div ref="flaeche" class="herde" :class="{ 'ist-bereit': bereit }" aria-hidden="true" />
  </div>
</template>

<style scoped>
.cv { padding: 28px var(--rand) 140px; }
.seite .cv__satz { max-width: 25em; font-size: clamp(24px, 3.5vw, 54px); line-height: 1.14; letter-spacing: -0.025em; text-wrap: pretty; }
.cv__wiese { position: relative; height: 190px; }
.cv__wiese .platz { left: 30%; bottom: 40px; }
.teil { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); column-gap: var(--spalte); margin-bottom: 64px; font-size: 19px; line-height: 1.42; }
.teil h2 { color: var(--leise); }
.teil ul { grid-column: 2 / -1; display: grid; row-gap: 28px; }
.eintrag { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: var(--spalte); }
.eintrag > div { grid-column: 2 / -1; max-width: 34em; }
.eintrag__zeit { font-variant-numeric: tabular-nums; }
.eintrag__zeile { color: var(--leise); }
.eintrag a { text-decoration: underline; text-underline-offset: 0.2em; }

@media (max-width: 700px) {
  .cv { padding-top: 16px; padding-bottom: 88px; }
  .cv__wiese { height: 150px; }
  .cv__wiese .platz { bottom: 28px; }
  .teil { grid-template-columns: 1fr; row-gap: 12px; margin-bottom: 44px; font-size: 17px; }
  .teil ul { grid-column: 1; }
  .eintrag { grid-template-columns: 1fr; }
  .eintrag > div { grid-column: 1; }
}
</style>
