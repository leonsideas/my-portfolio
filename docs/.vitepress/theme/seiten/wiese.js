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

// nur: Slug, wenn nur das Tier eines Projekts erscheinen soll (Projektseiten, CV). Dieses Tier lässt sich greifen und versetzen.
// seite: Element der ganzen Seite, flaeche: feststehendes Element für das Canvas, plaetze: { slug: Element } für die festen Figuren
export async function starteWiese ({ seite, flaeche, plaetze, assets, abbruch, nur }) {
  const Q = qualitaet()
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches
  const ab = new AbortController()
  let aus = false, raf = 0, B = 1, H = 1, S = 1, ppm = 90

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setClearColor(0xffffff, 0)
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q.pixelRatio))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  flaeche.append(renderer.domElement)
  // Sichtbare Höhe S: auf dem Handy ohne den Streifen, den die Adressleiste verdeckt
  const sicht = document.createElement('i')
  sicht.style.cssText = 'position:absolute;top:0;height:100svh'
  flaeche.append(sicht)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const umgebung = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = umgebung.texture
  scene.environmentIntensity = 0.55
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200)

  const sonne = new THREE.DirectionalLight(0xffffff, 2.3)
  sonne.castShadow = true
  sonne.shadow.mapSize.set(Q.schatten, Q.schatten)
  Object.assign(sonne.shadow.camera, { near: 1, far: 60 }) // Ausschnitt: siehe groesse()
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
    B = flaeche.clientWidth
    H = flaeche.clientHeight
    S = Math.min(H, sicht.offsetHeight || H)
    ppm = Math.min(112, Math.max(B * 0.066, 9.4 + B * 0.055)) // auf dem Handy kleiner: 30 bei 375 px
    const weite = Math.max(13, 0.75 * (B / 2 + H / 2 / SIN) / ppm + 1.5) // Schatten bis in alle Ecken
    Object.assign(sonne.shadow.camera, { left: -weite, right: weite, top: weite, bottom: -weite })
    sonne.shadow.camera.updateProjectionMatrix()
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
    sicht.remove()
    griff?.remove()
  }
  const beobachter = new ResizeObserver(() => { groesse(); stelleAuf(); platzMachen() })
  abbruch.addEventListener('abort', stop)

  let tiere = [], griff = null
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
  const zufallsort = (tier) => { const a = abstand(tier); return zuBoden(a + Math.random() * (B - 2 * a), S * (0.16 + Math.random() * 0.79)) }
  const imBild = (tier, p) => { const b = zuBild(p), a = abstand(tier); return b.x > a && b.x < B - a && b.y > S * 0.15 && b.y < S * 0.96 }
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
      fahrtSchritt(tier, dt, t)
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

  // --- Die Glocke läutet: Alle laufen aus dem Bild, beim nächsten Mal kommen sie wieder herein --------------
  let weg = false, leer = false
  // Platz hinter dem näheren Seitenrand, weit genug, dass auch Schatten und Feuerschein verschwinden
  function draussen (tier) {
    const b = zuBild(tier.pos)
    return zuBoden(b.x < B / 2 ? -3.4 * ppm : B + 3.4 * ppm, b.y + (ruhig ? 0 : (Math.random() - 0.5) * S * 0.08))
  }
  // Jedes Tier läuft auf eigenem Weg, Figuren ohne Beine hüpfen wie Spielzeug
  function schickeLos (tier, ziel, t, sofort) {
    const weit = Math.hypot(ziel.x - tier.pos.x, ziel.y - tier.pos.y)
    tier.fahrt = {
      von: tier.pos.clone(), nach: new THREE.Vector2(ziel.x, ziel.y), weit, fertig: false,
      start: t + (sofort ? 0 : Math.random() * 0.25), dauer: sofort || ruhig ? 0.001 : 0.8 + Math.min(weit / 7, 2.2),
    }
    tier.mode = 'fahrt' // eigener Zustand: herde.js spielt nur die Animation weiter
    tier.until = Infinity
  }
  function fahrtSchritt (tier, dt, t) {
    if (tier.zug) return zugSchritt(tier, dt, t)
    const f = tier.fahrt
    if (!f) return
    const p = THREE.MathUtils.clamp((t - f.start) / f.dauer, 0, 1), e = p * p * (3 - 2 * p)
    const laeuft = p > 0 && p < 1 && f.weit > 0.3
    tier.pos.lerpVectors(f.von, f.nach, e)
    if (tier.walker) {
      if (laeuft) {
        tier.turnTo(Math.atan2(f.nach.y - f.von.y, f.nach.x - f.von.x), dt, 9)
        tier.play('trot', 0.2)
        tier.actions?.trot.setEffectiveTimeScale(THREE.MathUtils.clamp(f.weit / f.dauer * 6 * p * (1 - p) / tier.gait.trot, 0.5, 2.6))
      } else if (p >= 1) tier.play('idle', 0.3)
      if (tier.sprite) tier.updateSprite(t, laeuft)
    }
    tier.fire?.position.copy(b2t(tier.pos.x + 1.05, tier.pos.y - 0.3, 0))
    tier.place()
    if (laeuft && !tier.walker) tier.group.position.y += Math.abs(Math.sin(p * Math.PI * Math.max(2, Math.round(f.weit * 0.9)))) * 0.35
    if (p < 1) return
    f.fertig = true
    if (weg) return
    tier.fahrt = null
    tier.mode = 'idle'
    tier.until = tier.walker ? t + Math.random() * 0.8 : 1e9
  }
  function schicke (an, sofort = false) {
    if (an === weg) return
    weg = an
    const t = clock.elapsedTime
    for (const tier of tiere) {
      const herein = () => tier.walker ? zuBoden(B * (0.14 + Math.random() * 0.72), S * (0.2 + Math.random() * 0.7)) : tier.home
      schickeLos(tier, an ? draussen(tier) : herein(), t, sofort)
    }
    platzMachen()
  }

  // --- Greifen: Ein unsichtbares Feld folgt dem Tier, daran lässt es sich hochheben und woanders absetzen -------
  function greifbar (tier) {
    griff = document.createElement('div')
    griff.className = 'griff'
    flaeche.append(griff)
    let start = null
    griff.addEventListener('pointerdown', (e) => {
      if (e.button || start) return
      e.preventDefault()
      griff.setPointerCapture(e.pointerId)
      const b = zuBild(tier.pos)
      start = { id: e.pointerId, dx: b.x - e.clientX, dy: b.y - e.clientY }
      tier.zug = { ziel: tier.pos.clone(), hoch: tier.zug?.hoch ?? 0, haelt: true }
      tier.versetzt = true // bleibt ab jetzt, wo es abgesetzt wird
      tier.fahrt = null
      tier.mode = 'fahrt'
      tier.until = Infinity
      griff.classList.add('ist-gegriffen')
      tier.fade(1)
    })
    griff.addEventListener('pointermove', (e) => {
      if (e.pointerId !== start?.id) return
      const p = zuBoden(THREE.MathUtils.clamp(e.clientX + start.dx, 24, B - 24), THREE.MathUtils.clamp(e.clientY + start.dy, 110, S - 8))
      tier.zug.ziel.set(p.x, p.y)
    })
    const los = (e) => {
      if (e.pointerId !== start?.id) return
      start = null
      tier.zug.haelt = false
      griff.classList.remove('ist-gegriffen')
    }
    for (const was of ['pointerup', 'pointercancel', 'lostpointercapture']) griff.addEventListener(was, los)
  }
  function zugSchritt (tier, dt, t) {
    const z = tier.zug
    const vorher = tier.pos.x
    tier.pos.lerp(z.ziel, 1 - Math.exp(-dt * 18))
    z.hoch += ((z.haelt ? 0.45 : 0) - z.hoch) * (1 - Math.exp(-dt * (z.haelt ? 12 : 16)))
    if (tier.actions && tier.walker) { // strampelt in der Luft
      tier.play(z.haelt ? 'trot' : 'idle', 0.15)
      tier.actions.trot?.setEffectiveTimeScale(1.2)
    }
    if (tier.sprite) tier.updateSprite(t, z.haelt)
    tier.fire?.position.copy(b2t(tier.pos.x + 1.05, tier.pos.y - 0.3, 0))
    tier.place()
    const neigung = THREE.MathUtils.clamp((vorher - tier.pos.x) / Math.max(dt, 0.001) * 0.04, -0.3, 0.3)
    z.neigung = (z.neigung ?? 0) + ((z.haelt ? neigung : 0) - (z.neigung ?? 0)) * Math.min(1, dt * 10)
    if (!tier.sprite) tier.group.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), z.neigung) // schwingt beim Tragen nach
    tier.group.position.y += z.hoch
    if (tier.fire) tier.fire.position.y += z.hoch
    if (z.haelt || z.hoch > 0.01) return
    tier.zug = null
    tier.home.copy(tier.pos)
    if (tier.fire) tier.placeFire()
    tier.mode = 'idle'
    tier.until = tier.walker ? t + 5 : 1e9 // sieht sich erst um, bevor es weiterläuft
  }
  function griffFolgt (tier) {
    const [w, h] = tier.sprite ? [1.5, 1.5] : tier.fire ? [3, 1.4] : tier.cfg.look === 'bison' ? [2.6, 1.9] : tier.cfg.blister || tier.cfg.motorik ? [2.2, 1.8] : [1.7, 1.4]
    const breit = Math.max(64, w * ppm), hoch = Math.max(56, h * ppm), b = zuBild(tier.pos)
    griff.style.width = breit + 'px'
    griff.style.height = hoch + 'px'
    griff.style.transform = `translate(${b.x - breit / 2 - (tier.fire ? 0.6 * ppm : 0)}px, ${b.y - hoch + 0.3 * ppm - (tier.zug?.hoch ?? 0) * ppm * 0.8}px)`
    griff.style.visibility = tier.opacity > 0.5 ? 'visible' : 'hidden'
  }

  // Feste Figuren stehen auf ihren Plätzen im Bild, ihr Fußpunkt ist die Unterkante des Platzes.
  // Plätze im Seiteninhalt zählen so, wie sie ganz oben auf der Seite zu sehen sind.
  function stelleAuf (alle = false) {
    for (const tier of tiere) {
      const el = plaetze[tier.cfg.slug]
      if ((tier.walker || tier.versetzt) && !alle) {
        if (weg) continue
        const b = zuBild(tier.pos) // Fenster kleiner geworden: zurück ins Bild holen
        const p = zuBoden(THREE.MathUtils.clamp(b.x, 0, B), THREE.MathUtils.clamp(b.y, 0, S))
        tier.pos.set(p.x, p.y)
        if (tier.versetzt) { tier.home.copy(tier.pos); if (tier.fire) tier.placeFire() }
        continue
      }
      if (!el) continue
      const r = el.getBoundingClientRect()
      const p = zuBoden(r.left + r.width / 2, Math.min(S - 16, r.bottom + (flaeche.contains(el) ? 0 : window.scrollY)))
      tier.home.set(p.x, p.y)
      if (weg) continue
      tier.fahrt = null
      tier.pos.copy(tier.home)
      if (tier.fire) tier.placeFire()
      tier.place()
    }
    if (weg) for (const tier of tiere) schickeLos(tier, draussen(tier), clock.elapsedTime, true)
  }

  for (const tier of tiere) { fuerWeiss(tier); laufeUeberall(tier) }
  const laeufer = tiere.filter(t => t.walker)
  laeufer.forEach((tier, i) => {
    const p = zuBoden(B * (0.1 + 0.8 * ((i * 0.618) % 1)), S * (0.24 + 0.68 * i / Math.max(1, laeufer.length - 1)))
    tier.pos.set(p.x, p.y)
    tier.until = 0.4 + Math.random() * 2
  })
  stelleAuf(true)
  beobachter.observe(flaeche)
  if (nur && tiere[0]) greifbar(tiere[0])

  // Stehende Figuren machen Platz, sobald unten die Mailadresse ins Bild kommt
  const kontakt = seite.querySelector('#kontakt')
  function platzMachen () {
    if (!kontakt) return
    const oben = kontakt.getBoundingClientRect().top
    for (const tier of tiere) if (!tier.walker && !tier.versetzt) tier.fade(!weg && zuBild(tier.home).y > oben ? 0 : 1)
  }
  window.addEventListener('scroll', platzMachen, { signal: ab.signal, passive: true })
  platzMachen()

  function bild () {
    if (aus) return
    raf = requestAnimationFrame(bild)
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime
    if (weg && tiere.every(tier => tier.fahrt?.fertig)) { // niemand mehr im Bild: nicht weiterrechnen
      if (!leer) renderer.render(scene, camera)
      leer = true
      return
    }
    leer = false
    herd.update(t, dt)
    if (griff) griffFolgt(tiere[0])
    renderer.render(scene, camera)
  }
  bild()

  return {
    stop,
    schicke,
    // Das Tier eines Projekts bleibt stehen und schaut sich um
    zeige (slug) {
      const tier = tiere.find(t => t.cfg.slug === slug)
      if (weg) return
      tier?.stopAndLook(clock.elapsedTime)
      tier?.voegel?.forEach(v => v.hop())
    },
  }
}
