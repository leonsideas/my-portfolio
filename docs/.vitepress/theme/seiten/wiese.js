// Die weiße Seite ist die Wiese. Durchsichtiges Canvas über der ganzen Seite, nur Tiere und Schatten.
// Die Tiere kommen unverändert aus ../deich/herde.js; hier werden nur Boden, Kamera, Licht und Laufwege ersetzt.
// Die Kamera steht still: Die Tiere bleiben beim Scrollen im Bild und laufen einfach weiter.
// Bildkoordinaten: px ab linker/oberer Kante des Fensters. Boden (Blender): x nach links, y nach unten im Bild.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createHerd } from '../deich/herde.js'
import { qualitaet } from '../deich/dateien.js'
import { wieseDateien } from './dateien.js'

const NEIGUNG = THREE.MathUtils.degToRad(35) // Blick schräg von oben auf die Seite
const SIN = Math.sin(NEIGUNG)
const MITTE_Y = 8 // Mitte des Bereichs, in dem herde.js laufen lässt (siehe laufeUeberall)
const b2t = (x, y, z) => new THREE.Vector3(x, z, -y)

// nur: Slug, wenn nur das Tier eines Projekts erscheinen soll (Projektseiten)
// folge: Reihenfolge der Projekte, wenn die Herde sich nach dem Pfiff aufstellt, reihenPlatz: Element, auf dem sie dann steht
// seite: scrollendes Element, flaeche: Element für das Canvas, plaetze: { slug: Element } für die festen Figuren
export async function starteWiese ({ seite, flaeche, plaetze, assets, abbruch, nur, folge = [], reihenPlatz }) {
  const Q = qualitaet()
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches
  const ab = new AbortController()
  let aus = false, raf = 0, B = 1, H = 1, ppm = 90

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setClearColor(0xffffff, 0)
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q.pixelRatio))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  flaeche.append(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const umgebung = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = umgebung.texture
  scene.environmentIntensity = 0.55
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200)

  const sonne = new THREE.DirectionalLight(0xffffff, 2.3)
  sonne.castShadow = true
  sonne.shadow.mapSize.set(Q.schatten, Q.schatten)
  Object.assign(sonne.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 })
  sonne.shadow.bias = -0.0004
  sonne.shadow.normalBias = 0.02
  scene.add(sonne, sonne.target)

  const boden = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.2 }))
  boden.rotation.x = -Math.PI / 2
  boden.receiveShadow = true
  scene.add(boden)

  // --- Bild <-> Boden ---------------------------------------------------------
  const zuBoden = (px, py) => ({ x: -(px - B / 2) / ppm, y: py / (ppm * SIN) })
  const zuBild = (p) => ({ x: B / 2 - p.x * ppm, y: p.y * ppm * SIN })

  function groesse () {
    B = seite.clientWidth
    H = seite.clientHeight
    ppm = THREE.MathUtils.clamp(B * 0.066, 56, 112)
    renderer.setSize(B, H)
    Object.assign(camera, { left: -B / 2 / ppm, right: B / 2 / ppm, top: H / 2 / ppm, bottom: -H / 2 / ppm })
    camera.updateProjectionMatrix()
    const z = -(H / 2) / (ppm * SIN)
    camera.position.set(0, 60 * SIN, z - 60 * Math.cos(NEIGUNG))
    camera.lookAt(0, 0, z)
    camera.updateMatrixWorld()
    sonne.target.position.set(0, 0, z)
    sonne.position.set(9, 20, z - 9)
  }
  groesse()

  // --- Herde ------------------------------------------------------------------
  // herde.js erwartet ein Element für Klicks und ein Textfeld; beides übernimmt hier die Seite selbst.
  const attrappe = document.createElement('div')
  attrappe.innerHTML = '<button class="panel-zurueck"></button>'
  const clock = new THREE.Clock()
  const world = {
    scene, camera, clock, b2t, qualitaet: Q, dateien: wieseDateien(nur), root: document.createElement('div'),
    controls: { target: new THREE.Vector3() }, signal: ab.signal, profile: () => 0, nacht: false, tageslicht: 1,
    ui: { assets, panel: attrappe }, imBild: () => true, panelUnten: () => true, faceCamera: () => Math.PI + 0.22, // leicht schräg, damit die Figuren Tiefe zeigen
    startKamera: () => ({ pos: camera.position.clone(), target: new THREE.Vector3() }),
  }
  const stop = () => {
    if (aus) return
    aus = true
    ab.abort()
    cancelAnimationFrame(raf)
    beobachter.disconnect()
    umgebung.dispose()
    pmrem.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
  const beobachter = new ResizeObserver(() => { groesse(); stelleAuf(); platzMachen() })
  abbruch.addEventListener('abort', stop)

  let tiere = []
  const herd = await createHerd(world)
  if (aus) return null
  tiere = herd.tiere
  if (nur) {
    for (const t of tiere) {
      if (t.cfg.slug === nur) continue
      t.group.removeFromParent()
      t.fire?.removeFromParent()
      t.voegel?.forEach((v) => { v.perch.removeFromParent(); v.flyer.removeFromParent() })
    }
    tiere.splice(0, tiere.length, ...tiere.filter(t => t.cfg.slug === nur)) // dieselbe Liste nutzt herd.update
  }

  // Leuchtende Looks sind für dunklen Grund gemacht (additiv); auf Weiß brauchen sie normale Deckung.
  const fuerWeiss = (tier) => {
    const holo = [0x0077b6, 0xe0243f, 0x00a68c]
    let n = 0
    if (tier.cfg.look === 'hologramm') {
      tier.group.traverse((o) => {
        if (!o.isSkinnedMesh) return
        o.material.blending = THREE.NormalBlending
        o.material.toneMapped = false
        o.material.color.set(holo[n++ % 3])
        o.material.userData.baseOpacity = 0.99
      })
    }
    tier.fire?.traverse((o) => {
      const m = o.material
      if (!m || m.blending !== THREE.AdditiveBlending) return
      m.blending = THREE.NormalBlending
      m.userData.baseOpacity = 0.99 // bleibt so auch nach dem Aus- und Einblenden durchsichtig
      if (m.isShaderMaterial) {
        m.fragmentShader = m.fragmentShader
          .replace('gl_FragColor = vec4(c * 1.6 * edge, 1.0);', `
            vec3 k = c * 1.6 * edge;
            float a = clamp(max(k.r, max(k.g, k.b)), 0.0, 1.0);
            gl_FragColor = vec4(k / max(a, 0.001), a);`)
          .replace('vec3(1.0, 0.4, 0.1) * 0.45, pow(', 'vec3(1.0, 0.62, 0.3), 0.35 * pow(')
      }
      m.needsUpdate = true
    })
    if (tier.sprite) {
      tier.sprite.rotation.x = -NEIGUNG // flache Figuren schauen genau in die Kamera
      tier.sprite.castShadow = true
      tier.gait = { walk: 0.5, trot: 1.0 }
    }
  }

  // Irgendwo im Bild, auch auf den Wörtern. Große Tiere halten mehr Abstand zum Rand.
  const abstand = (tier) => Math.min(B * 0.25, tier.radius * 1.5 * ppm)
  const zufallsort = (tier) => { const a = abstand(tier); return zuBoden(a + Math.random() * (B - 2 * a), H * (0.16 + Math.random() * 0.79)) }
  const imBild = (tier, p) => { const b = zuBild(p), a = abstand(tier); return b.x > a && b.x < B - a && b.y > H * 0.15 && b.y < H * 0.96 }
  // Nächstes Ziel liegt grob in Laufrichtung, so entstehen Bögen statt Zickzack. Am Rand wird umgedreht.
  function naechsterOrt (tier) {
    const y = tier.pos.y + (tier.versatz ?? 0)
    for (let i = 0; i < 12; i++) {
      const w = tier.heading + (Math.random() - 0.5) * (1.6 + i * 0.4)
      const weit = 2 + Math.random() * 4
      const p = { x: tier.pos.x + Math.cos(w) * weit, y: y + Math.sin(w) * weit }
      if (imBild(tier, p)) return p
    }
    return zufallsort(tier)
  }
  const geheZu = (tier, ort, t, gang) => {
    tier.target.set(ort.x, ort.y - (tier.versatz ?? 0))
    tier.neuesZiel = true
    tier.mode = gang
    const weg = Math.hypot(ort.x - tier.pos.x, ort.y - (tier.versatz ?? 0) - tier.pos.y)
    tier.until = t + 1.3 * weg / tier.gait[gang] + 4
    tier.play(gang)
  }

  function laufeUeberall (tier) {
    const original = tier.update
    tier.versatz = 0
    const takt = 0.45 + Math.random() * 0.3, phase = Math.random() * 6.28, mitte = new THREE.Vector2()
    tier.gross = 1
    tier.ruheBlick = tier.heading
    // herde.js begrenzt y auf den Deichhang. Für die Berechnung rückt deshalb alles kurz in dessen Mitte.
    tier.update = function (t, dt, herde) {
      const v = tier.pos.y - MITTE_Y
      for (const o of herde) o.pos.y -= v
      tier.target.y -= v
      tier.versatz = v
      // Leichtes Schlendern: Das Ziel pendelt aus Sicht des Tiers sanft nach links und rechts
      const pendel = Math.sin(t * takt + phase) * 0.45
      tier.neuesZiel = false
      mitte.copy(tier.pos)
      tier.target.rotateAround(mitte, pendel)
      original.call(tier, t, dt, herde)
      if (!tier.neuesZiel) tier.target.rotateAround(mitte, -pendel)
      tier.versatz = 0
      tier.target.y += v
      for (const o of herde) o.pos.y += v
      tier.place()
      reiheSchritt(tier, t, dt)
    }
    if (!tier.walker) return
    tier.decide = function (t) {
      if (tier.busy) return
      const r = Math.random()
      if (ruhig) { tier.mode = 'idle'; tier.until = t + 1e9; tier.play('idle') }
      else if (!imBild(tier, { x: tier.pos.x, y: tier.pos.y + tier.versatz })) geheZu(tier, zufallsort(tier), t, 'walk')
      else if (r < 0.66) geheZu(tier, naechsterOrt(tier), t, r < 0.05 ? 'trot' : 'walk')
      else if (r < 0.87 && tier.actions) { tier.mode = 'graze'; tier.until = t + 3 + Math.random() * 5; tier.play('graze') }
      else { tier.mode = 'idle'; tier.until = t + 1 + Math.random() * 2.5; tier.play('idle') }
    }
  }

  // --- Pfiff: Alle stellen sich in einer Reihe am unteren Bildrand auf --------------
  let reihe = false, angehoben = 0 // so weit steht der Platz schon über dem unteren Bildrand (Boden-Einheiten)
  const breite = (tier) => (tier.sprite ? Math.abs(tier.sprite.scale.x) : tier.fire ? 3 : tier.cfg.look === 'bison' ? 2.6 : tier.cfg.blister || tier.cfg.motorik ? 2.1 : 1.6)
  function reihenPlaetze () {
    const alle = [...tiere].sort((a, b) => folge.indexOf(a.cfg.slug) - folge.indexOf(b.cfg.slug))
    const luft = 0.3, summe = alle.reduce((n, t) => n + breite(t), 0) + luft * (alle.length - 1)
    const k = Math.min(0.72, (B - 28) / ppm / summe)
    seite.style.setProperty('--reihe', Math.round((1.85 * k + 0.12) * ppm) + 'px')
    let x = B / 2 - summe * k * ppm / 2
    return new Map(alle.map((tier) => {
      const w = breite(tier) * k * ppm
      const mitte = x + w / 2 + (tier.fire ? 0.62 * k * ppm : 0) // das Feuer liegt links neben seinem Schaf
      x += w + luft * k * ppm
      return [tier, { ...zuBoden(mitte, H - (0.4 * k + 0.05) * ppm), k }]
    }))
  }
  // Jedes Tier läuft auf eigenem Weg zu seinem Platz, Figuren ohne Beine hüpfen wie Spielzeug
  function schickeLos (tier, ziel, k, inReihe, t, sofort) {
    const weit = Math.hypot(ziel.x - tier.pos.x, ziel.y - tier.pos.y)
    tier.fahrt = {
      von: tier.pos.clone(), nach: new THREE.Vector2(ziel.x, ziel.y), kVon: tier.gross, kNach: k, inReihe, weit,
      start: t + (sofort ? 0 : Math.random() * 0.25), dauer: sofort || ruhig ? 0.001 : 0.9 + weit / 7,
    }
    tier.mode = 'reihe' // eigener Zustand: herde.js spielt nur die Animation weiter
    tier.until = Infinity
  }
  function reiheSchritt (tier, t, dt) {
    const f = tier.fahrt
    if (f) {
      const p = THREE.MathUtils.clamp((t - f.start) / f.dauer, 0, 1), e = p * p * (3 - 2 * p)
      const laeuft = p > 0 && p < 1 && f.weit > 0.3
      tier.pos.lerpVectors(f.von, f.nach, e)
      if (f.inReihe) tier.pos.y -= angehoben * e
      tier.gross = f.kVon + (f.kNach - f.kVon) * e
      if (tier.walker) {
        const tempo = f.weit / f.dauer * 6 * p * (1 - p)
        if (laeuft) {
          tier.turnTo(Math.atan2(f.nach.y - f.von.y, f.nach.x - f.von.x), dt, 9)
          tier.play('trot', 0.2)
          tier.actions?.trot.setEffectiveTimeScale(THREE.MathUtils.clamp(tempo / tier.gait.trot / tier.gross, 0.5, 2.6))
        } else if (p >= 1) {
          if (f.inReihe) tier.turnTo(Math.PI - 0.32, ruhig ? 1 : dt, 6)
          tier.play('idle', 0.3)
        }
        if (tier.sprite) tier.updateSprite(t, laeuft || f.inReihe)
      }
      tier.place()
      if (laeuft && !tier.walker) tier.group.position.y += Math.abs(Math.sin(p * Math.PI * Math.max(2, Math.round(f.weit * 0.9)))) * 0.35 * tier.gross
      if (p >= 1 && !f.inReihe) {
        tier.fahrt = null
        tier.mode = 'idle'
        tier.until = tier.walker ? t + Math.random() * 0.8 : 1e9
      }
    }
    // Hüpfer, wenn auf das Bild dazu gezeigt wird
    const h = (t - (tier.huepft ?? -9)) / 0.42
    if (h < 1) tier.group.position.y += Math.sin(h * Math.PI) * 0.5 * tier.gross
    tier.group.scale.setScalar(tier.gross)
    if (tier.fire) {
      tier.fire.position.copy(b2t(tier.pos.x + 1.05 * tier.gross, tier.pos.y - 0.3 * tier.gross, 0))
      tier.fire.scale.setScalar(tier.gross)
    }
    tier.voegel?.forEach((v) => { v.perch.scale.setScalar(tier.gross); v.flyer.scale.setScalar(tier.gross) })
  }
  function pfeife (an, sofort = false) {
    if (an === reihe) return
    reihe = an
    const t = clock.elapsedTime
    if (an) for (const [tier, z] of reihenPlaetze()) schickeLos(tier, z, z.k, true, t, sofort)
    else {
      for (const tier of tiere) {
        // Vom Rand ins Bild hineinlaufen, danach übernimmt wieder jedes Tier selbst
        const b = zuBild(tier.pos)
        const ziel = tier.walker ? zuBoden(THREE.MathUtils.clamp(b.x + (Math.random() - 0.5) * B * 0.5, B * 0.12, B * 0.88), H * (0.3 + Math.random() * 0.55)) : tier.home
        schickeLos(tier, ziel, 1, false, t, sofort)
      }
    }
    platzMachen()
  }

  // Feste Figuren stehen auf ihren Plätzen im Bild, ihr Fußpunkt ist die Unterkante des Platzes.
  // Plätze im Seiteninhalt zählen so, wie sie ganz oben auf der Seite zu sehen sind.
  function stelleAuf (alle = false) {
    const s = seite.getBoundingClientRect()
    for (const tier of tiere) {
      const el = plaetze[tier.cfg.slug]
      if (tier.walker && !alle) {
        if (reihe) continue
        const b = zuBild(tier.pos) // Fenster kleiner geworden: zurück ins Bild holen
        const p = zuBoden(THREE.MathUtils.clamp(b.x, 0, B), THREE.MathUtils.clamp(b.y, 0, H))
        tier.pos.set(p.x, p.y)
        continue
      }
      if (!el) continue
      const r = el.getBoundingClientRect()
      const p = zuBoden(r.left - s.left + r.width / 2, Math.min(H - 16, r.bottom - s.top + (flaeche.contains(el) ? 0 : seite.scrollTop)))
      tier.home.set(p.x, p.y)
      if (reihe) continue
      tier.fahrt = null
      tier.pos.copy(tier.home)
      if (tier.fire) tier.placeFire()
      tier.place()
    }
    if (reihe) for (const [tier, z] of reihenPlaetze()) schickeLos(tier, z, z.k, true, clock.elapsedTime, true)
  }

  for (const tier of tiere) { fuerWeiss(tier); laufeUeberall(tier) }
  const laeufer = tiere.filter(t => t.walker)
  laeufer.forEach((tier, i) => {
    const p = zuBoden(B * (0.1 + 0.8 * ((i * 0.618) % 1)), H * (0.24 + 0.68 * i / Math.max(1, laeufer.length - 1)))
    tier.pos.set(p.x, p.y)
    tier.until = 0.4 + Math.random() * 2
  })
  stelleAuf(true)
  beobachter.observe(seite)

  // Stehende Figuren machen Platz, sobald unten die Mailadresse ins Bild kommt
  const kontakt = seite.querySelector('#kontakt')
  function platzMachen () {
    if (!kontakt) return
    const oben = kontakt.getBoundingClientRect().top - seite.getBoundingClientRect().top
    for (const tier of tiere) if (!tier.walker) tier.fade(!reihe && zuBild(tier.home).y > oben ? 0 : 1)
  }
  seite.addEventListener('scroll', platzMachen, { signal: ab.signal, passive: true })
  platzMachen()

  function bild () {
    if (aus) return
    raf = requestAnimationFrame(bild)
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime
    if (reihe && reihenPlatz) angehoben = Math.max(0, seite.getBoundingClientRect().bottom - reihenPlatz.getBoundingClientRect().bottom) / (ppm * SIN)
    herd.update(t, dt)
    renderer.render(scene, camera)
  }
  bild()

  return {
    stop,
    pfeife,
    // Das Tier eines Projekts bleibt stehen und schaut sich um
    zeige (slug) {
      const tier = tiere.find(t => t.cfg.slug === slug)
      if (reihe) { if (tier && !ruhig) tier.huepft = clock.elapsedTime; return }
      tier?.stopAndLook(clock.elapsedTime)
      tier?.voegel?.forEach(v => v.hop())
    },
  }
}
