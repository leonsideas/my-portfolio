<script setup lang="ts">
// Startseite.
// Die weiße Seite ist die Wiese: Projektnamen groß als Text, die Herde läuft darüber (wiese.js).
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import './basis.css'
import SeiteKopf from './SeiteKopf.vue'
import SeiteFuss from './SeiteFuss.vue'
import { useSeitenwechsel } from './useSeitenwechsel'
import { fontClassBySlug } from '../data/projectTypography'
import { useProjekte } from './useProjekte'
import { vorladen } from './dateien.js'

const projekte = useProjekte()
const seitenwechsel = useSeitenwechsel()

// Figuren, die nicht laufen, haben feste Plätze im Bild
const FESTE = ['Moi', 'Uebergangsobjekte', 'Migration', 'LightbyNight']

const seite = ref<HTMLElement | null>(null)
const flaeche = ref<HTMLElement | null>(null)
const wieseTeil = ref<HTMLElement | null>(null)
const bereit = ref(false)
const aktiv = ref<string | null>(null)
const imIndex = ref(false)
const bewegt = ref(false) // erst nach dem ersten Bild, damit beim Laden nichts verspätet umspringt

let wiese: any = null
const abbruch = new AbortController()

onMounted(async () => {
  imIndex.value = location.hash === '#index'
  masse = new ResizeObserver(messe)
  masse.observe(wieseTeil.value!)
  for (const was of ['scroll', 'resize']) window.addEventListener(was, () => { if (imIndex.value) spieleFilme() }, { passive: true, signal: abbruch.signal })
  document.fonts?.ready.then(messe)
  requestAnimationFrame(() => requestAnimationFrame(() => { bewegt.value = true }))
  try {
    vorladen(withBase('/deich/'))
    const { starteWiese } = await import('./wiese.js')
    if (abbruch.signal.aborted) return
    const plaetze = Object.fromEntries(FESTE.map(s => [s, flaeche.value!.querySelector(`[data-platz="${s}"]`)]))
    wiese = await starteWiese({ seite: seite.value, flaeche: flaeche.value, plaetze, assets: withBase('/deich/'), abbruch: abbruch.signal })
    if (imIndex.value) wiese?.schicke(true, true)
    bereit.value = !!wiese
  } catch (e) {
    console.error(e) // ohne WebGL bleibt die Seite als Text und Index voll benutzbar
  }
})

onBeforeUnmount(() => { abbruch.abort(); masse?.disconnect(); wiese?.stop() })
watch(aktiv, slug => wiese?.zeige(slug))
watch(imIndex, an => wiese?.schicke(an))

// Im Raster laufen die Videos von selbst, schwarz-weiß wie die Bilder. Geladen und abgespielt wird nur, was gerade zu sehen ist.
// Gerechnet wird mit dem endgültigen Platz im Raster: Während der Verwandlung liegen noch alle Bilder im ersten Bildschirm.
function zuSehen(v: HTMLVideoElement) {
  const { y, h } = ort(v.parentElement!)
  const oben = wieseTeil.value!.getBoundingClientRect().top + y
  return oben + h * 0.85 > 0 && oben + h * 0.15 < window.innerHeight
}
function spieleFilme() {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches
  for (const v of wieseTeil.value?.querySelectorAll('video') ?? []) {
    if (!imIndex.value || ruhig || !zuSehen(v)) { v.pause(); continue }
    if (!v.src) v.src = (window.innerWidth <= 700 ? v.dataset.klein : v.dataset.gross)!
    v.muted = true // sonst startet es auf dem iPhone nicht von selbst
    if (v.paused) v.play().catch(() => { /* schon wieder aus dem Blick oder Stromsparmodus: das Standbild bleibt, Antippen versucht es noch einmal */ })
  }
}
watch([imIndex, aktiv], spieleFilme, { flush: 'post' })

// Die Tiere sind nur Bild, Zeigen und Klicken gilt immer dem Wort oder Foto darunter
function zeigerBewegt(e: PointerEvent) {
  if (e.pointerType !== 'touch') aktiv.value = slugVon(e)
}

// Mit dem Finger: Das erste Tippen zeigt, was sonst das Hovern zeigt (Projektschrift oder Farbe), das zweite öffnet das Projekt.
// Gemerkt wird der Stand beim Aufsetzen, denn bis zum Klick hat der Fokus den Link schon aktiv gemacht. Tastatur und Maus öffnen direkt.
const slugVon = (e: Event) => (e.target as Element).closest?.<HTMLElement>('[data-slug]')?.dataset.slug ?? null
let finger: { vorher: string | null } | null = null
function fingerAuf(e: PointerEvent) { finger = e.pointerType === 'touch' ? { vorher: aktiv.value } : null }
function geklickt(e: MouseEvent) {
  const tipp = finger
  finger = null
  if (tipp) {
    const slug = slugVon(e)
    if (slug && slug !== tipp.vorher) e.preventDefault()
    aktiv.value = slug
  }
  seitenwechsel(e)
}

// Verwandlung: Jedes Bild kennt den Platz seines Titels und umgekehrt. Daraus rechnet CSS den Übergang.
let masse: ResizeObserver | null = null
function ort(el: HTMLElement) {
  let x = 0, y = 0
  for (let e: HTMLElement | null = el; e && e !== wieseTeil.value; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop }
  return { x, y, b: el.offsetWidth, h: el.offsetHeight }
}
function messe() {
  const teil = wieseTeil.value
  if (!teil) return
  for (const p of projekte.value) {
    const wort = teil.querySelector<HTMLElement>(`.woerter [data-slug="${p.slug}"] .wort`)!
    const bild = teil.querySelector<HTMLElement>(`.bilder [data-slug="${p.slug}"] .werk__bild`)!
    const w = ort(wort), k = ort(bild)
    // Bild: auf die Breite des Titels gebracht und auf dessen Höhe beschnitten
    const s = w.b / k.b
    const rand = Math.max(0, (k.h - w.h / s) / 2)
    bild.style.setProperty('--zu-titel', `translate(${w.x - k.x}px, ${w.y - k.y - rand * s}px) scale(${s})`)
    bild.style.setProperty('--schnitt', `inset(${rand}px 0)`)
    // Titel: schrumpft an die Stelle der Bildunterschrift
    wort.style.setProperty('--zu-bild', `translate(${k.x - w.x}px, ${k.y + k.h - w.y}px) scale(${Math.min(1, 20 / w.h)})`)
  }
}

// Wechsel zwischen Titeln und Bildern an Ort und Stelle, ohne zu scrollen
async function wechsle(ziel: 'herde' | 'index') {
  aktiv.value = null
  await nextTick()
  const gescrollt = window.scrollY
  imIndex.value = ziel === 'index'
  await nextTick()
  // Zurück zur Herde geht es nach oben. Die Bilder starten trotzdem dort, wo sie gerade zu sehen waren.
  if (ziel === 'herde' && gescrollt) {
    window.scrollTo(0, 0)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wieseTeil.value!.querySelector('.bilder')!.animate(
        [{ transform: `translateY(${-gescrollt}px)` }, { transform: 'none' }],
        { duration: 720, easing: 'cubic-bezier(0.6, 0, 0.15, 1)' },
      )
    }
  }
  history.replaceState(history.state, '', ziel === 'index' ? '#index' : location.pathname + location.search)
}
</script>

<template>
  <div ref="seite" class="seite vp-raw" @click="geklickt" @pointerdown="fingerAuf" @pointercancel="finger = null" @pointermove="zeigerBewegt" @pointerleave="$event.pointerType !== 'touch' && (aktiv = null)">
    <SeiteKopf :ansicht="imIndex ? 'index' : 'herde'" @ansicht="wechsle" />

    <main>
      <section ref="wieseTeil" class="wiese" :class="{ 'hat-aktiv': aktiv, 'ist-index': imIndex, 'ist-bewegt': bewegt }">
        <ul class="woerter">
          <li v-for="(p, i) in projekte" :key="p.slug" :style="{ '--i': i }">
            <a :href="p.href" :data-slug="p.slug" :class="{ 'ist-aktiv': aktiv === p.slug }" @focus="aktiv = p.slug" @blur="aktiv = null">
              <span class="wort">
                <span class="wort__ruhig">{{ p.title }}</span>
                <span class="wort__eigen" :class="fontClassBySlug[p.slug]" aria-hidden="true">{{ p.title }}</span>
              </span>
              <span class="wort__daten">{{ p.year }}<span class="wort__format"><br />{{ p.format }}</span></span>
            </a>
          </li>
        </ul>
        <ul class="bilder">
          <li v-for="(p, i) in projekte" :key="p.slug" class="werk" :style="{ '--i': i }">
            <a :href="p.href" :data-slug="p.slug" :class="{ 'ist-aktiv': aktiv === p.slug }" @focus="aktiv = p.slug" @blur="aktiv = null">
              <span class="werk__bild">
                <img v-if="p.bild" :src="p.bild" alt="" />
                <!-- Ohne Bild: nur der Name in der Projektschrift -->
                <span v-else class="werk__titelbild" :class="fontClassBySlug[p.slug]" aria-hidden="true">{{ p.title }}</span>
                <video v-if="p.film" :data-gross="p.film.gross" :data-klein="p.film.klein" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" @playing="($event.target as Element).classList.add('laeuft')" />
              </span>
              <span class="werk__zeile">{{ p.title }}<span class="werk__jahr">{{ p.year }}</span></span>
            </a>
          </li>
        </ul>
      </section>
    </main>

    <SeiteFuss />

    <div ref="flaeche" class="herde" :class="{ 'ist-bereit': bereit }" aria-hidden="true">
      <span v-for="s in FESTE" :key="s" class="platz" :data-platz="s" />
    </div>
  </div>
</template>

<style scoped>
/* Zehn Zeilen füllen genau den ersten Bildschirm. Titel und Bilder liegen übereinander, sichtbar ist immer eins davon. */
.wiese { display: grid; align-items: start; --zeile: clamp(48px, calc((100svh - var(--kopf) - 28px) / 10), 112px); position: relative; --hoch: max(calc(100svh - var(--kopf)), calc(var(--zeile) * 10 + 28px)); min-height: var(--hoch); padding: 4px var(--rand) 24px; }
.woerter, .bilder { grid-area: 1 / 1; min-width: 0; }
.woerter { display: grid; justify-items: start; }
.woerter a { display: flex; align-items: center; gap: 20px; height: var(--zeile); transition: color 140ms ease; }
.wort { position: relative; font-size: min(calc(var(--zeile) * 0.86), 6.6vw); line-height: 1; letter-spacing: -0.035em; white-space: nowrap; }
/* Der gerade sichtbare Schriftzug steht im Textfluss, dadurch haben Jahr und Format immer denselben Abstand */
.wort__eigen { position: absolute; left: 0; top: 0; visibility: hidden; }
.wort__eigen:not(#x) { letter-spacing: normal; line-height: 1; }
.wort__daten { color: var(--leise); font-size: 14px; line-height: 1.3; visibility: hidden; }
.hat-aktiv .woerter a:not(.ist-aktiv) { color: #c9c9c9; }
.ist-aktiv .wort__ruhig { position: absolute; left: 0; top: 0; visibility: hidden; }
.ist-aktiv .wort__eigen { position: static; }
.wort__eigen.font-stottern { margin-right: -0.26em; } /* Leerraum, den diese Schrift hinter jedem Buchstaben mitbringt */
.ist-aktiv .wort__eigen, .ist-aktiv .wort__daten { visibility: visible; }

.platz[data-platz="Moi"] { left: 47%; top: 67svh; }
.platz[data-platz="Uebergangsobjekte"] { left: 85%; top: 40svh; }
.platz[data-platz="Migration"] { left: 72%; top: 68svh; }
.platz[data-platz="LightbyNight"] { left: 86%; top: 93svh; }

/* Gleich große Bilder, immer zwei nebeneinander über die ganze Breite */
.bilder { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px var(--spalte); padding: 24px 0 72px; }
/* In der Herde zählt die Höhe der Bilder nicht mit, die Seite bleibt so kurz wie die Titel */
.wiese:not(.ist-index) { overflow: clip; }
.wiese:not(.ist-index) .bilder { grid-area: auto; position: absolute; top: 4px; left: var(--rand); right: var(--rand); }
.werk a { display: block; }
.werk__bild { position: relative; display: block; aspect-ratio: 4 / 3; overflow: hidden; transform-origin: 0 0; container-type: inline-size; }
.werk__bild img { display: block; width: 100%; height: 100%; object-fit: cover; background: #ededeb; filter: grayscale(1); transition: filter 260ms ease; }
.werk__titelbild { display: grid; place-items: center; height: 100%; background: var(--tinte); color: #fff; font-size: 13cqw; line-height: 1; }
.werk__zeile { display: flex; flex-wrap: wrap; justify-content: space-between; column-gap: 12px; margin-top: 8px; font-size: 14px; }
.werk__jahr { color: var(--leise); font-variant-numeric: tabular-nums; }
/* Farbe kommt beim Zeigen */
.werk a.ist-aktiv :is(img, video) { filter: none; }
.werk__bild video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; filter: grayscale(1); transition: opacity 260ms ease, filter 260ms ease; }
.werk__bild video.laeuft { opacity: 1; } /* bis es wirklich läuft, bleibt das Standbild */

/* Verwandlung */
.wort { transform-origin: 0 0; }
.ist-index .wort { transform: var(--zu-bild); opacity: 0; }
.ist-index .woerter { visibility: hidden; }
.ist-index .woerter :is(.wort__eigen, .wort__daten) { visibility: hidden; }
.wiese:not(.ist-index) .werk__bild { transform: var(--zu-titel); clip-path: var(--schnitt); opacity: 0; }
.wiese:not(.ist-index) .werk__zeile { opacity: 0; }
.wiese:not(.ist-index) .bilder { visibility: hidden; }
.werk__bild { clip-path: inset(0); }
.ist-bewegt {
  --dauer: 720ms;
  --kurve: cubic-bezier(0.6, 0, 0.15, 1);
}
.ist-bewegt :is(.woerter, .bilder) { transition: visibility 0s; }
.ist-bewegt.ist-index .woerter, .ist-bewegt:not(.ist-index) .bilder { transition-delay: 920ms; }
.ist-bewegt .werk__bild { transition: transform var(--dauer) var(--kurve) calc(var(--i) * 22ms), clip-path var(--dauer) var(--kurve) calc(var(--i) * 22ms), opacity 300ms ease calc(var(--i) * 22ms); }
.ist-bewegt:not(.ist-index) .werk__bild { transition-delay: calc(var(--i) * 22ms), calc(var(--i) * 22ms), calc(var(--i) * 22ms + 400ms); }
.ist-bewegt .wort { transition: transform var(--dauer) var(--kurve) calc(var(--i) * 22ms), opacity 300ms ease calc(var(--i) * 22ms + 380ms); }
.ist-bewegt.ist-index .wort { transition-delay: calc(var(--i) * 22ms), calc(var(--i) * 22ms + 60ms); }
.ist-bewegt .werk__zeile { transition: opacity 200ms ease; }
.ist-bewegt.ist-index .werk__zeile { transition-delay: 640ms; }

@media (max-width: 700px) {
  /* Der längste Titel füllt die Breite, die festen Figuren stehen neben den kurzen */
  .wort { font-size: min(calc(var(--zeile) * 0.86), 10.8vw); }
  .wort__daten { font-size: 12px; }
  .wort__format { display: none; }
  .woerter a { gap: 12px; }
  .platz[data-platz="Moi"] { left: 42%; top: 71svh; }
  .platz[data-platz="Uebergangsobjekte"] { left: 80%; top: 19svh; }
  .platz[data-platz="Migration"] { left: 78%; top: 60svh; }
  .platz[data-platz="LightbyNight"] { left: 80%; top: 89svh; }

  .bilder { gap: 20px 12px; padding: 8px 0 40px; }
  .werk__zeile { font-size: 13px; }
}

@media (prefers-reduced-motion: reduce) {
  .wiese :is(ul, a, .wort, .werk__bild, .werk__zeile, img) { transition: none !important; }
}
</style>
