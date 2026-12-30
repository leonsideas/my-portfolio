// Dateien der Herde: verkleinerte Kopien aus public/herde/, sonst die gemeinsamen aus public/deich/.
// Schlüssel wie in ../deich/dateien.js. Schlafbilder und Gras braucht die weiße Wiese nicht.
const ALLE = {
  schaf: '../herde/schaf.glb',
  bison: '../herde/bison.glb',
  steinschaf: '../herde/steinschaf.glb',
  taucher: '../herde/taucher.glb',
  blaumeiseSitzend: '../herde/blaumeise_sitzend.glb',
  blaumeiseFlug: '../herde/blaumeise_flug.glb',
  rotkehlchenSitzend: '../herde/rotkehlchen_sitzend.glb',
  rotkehlchenFlug: '../herde/rotkehlchen_flug.glb',
  sprite: 'portfolio_strichschaf.png',
  spriteLiegend: 'portfolio_strichschaf.png',
  kilma: 'kilma_schaf.png',
  kilmaLiegend: 'kilma_schaf.png',
  blisterKarte: 'blister_karte.webp',
  feuer: 'feuer_flipbook.webp',
}
const BRAUCHT = {
  Reefresh: ['taucher'],
  Uebergangsobjekte: ['schaf', 'blisterKarte'],
  Portfolio: ['sprite'],
  Klanggestalten: ['schaf', 'blaumeiseSitzend', 'blaumeiseFlug', 'rotkehlchenSitzend', 'rotkehlchenFlug'],
  Migration: ['schaf'],
  Moi: ['steinschaf'],
  Kilma: ['kilma'],
  Uebersee: ['bison'],
  Stottern: ['schaf'],
  LightbyNight: ['schaf', 'feuer'],
}

// nur: Slug, wenn nur ein Tier erscheint. herde.js lädt immer alles, die übrigen Plätze füllen deshalb winzige Platzhalter.
export function wieseDateien (nur) {
  if (!nur) return ALLE
  return Object.fromEntries(Object.entries(ALLE).map(([k, datei]) =>
    [k, BRAUCHT[nur].includes(k) ? datei : datei.endsWith('.glb') ? '../herde/leer.glb' : ALLE.sprite]))
}

// Schon anfordern, während Three.js noch lädt
export function vorladen (basis, nur) {
  const liste = new Set(Object.values(wieseDateien(nur)))
  if ([...liste].some(d => d.endsWith('.glb') && !d.endsWith('leer.glb'))) liste.add('draco/draco_wasm_wrapper.js').add('draco/draco_decoder.wasm')
  for (const datei of liste) fetch(basis + datei).catch(() => { /* die Szene lädt selbst noch einmal und meldet Fehler dort */ })
}
