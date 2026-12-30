// Seitenverhältnis jedes Projektbilds, für das ausgerichtete Raster der Projektseiten: { Projekt: { Datei: Breite / Höhe } }
import { closeSync, openSync, readdirSync, readSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const works = fileURLToPath(new URL('../../../works/', import.meta.url))

function verhaeltnis(datei: string) {
  const b = Buffer.alloc(30), f = openSync(datei, 'r')
  readSync(f, b, 0, 30, 0)
  closeSync(f)
  const art = b.toString('ascii', 12, 16)
  if (art === 'VP8X') return (b.readUIntLE(24, 3) + 1) / (b.readUIntLE(27, 3) + 1)
  if (art === 'VP8L') { const n = b.readUInt32LE(21); return ((n & 0x3fff) + 1) / (((n >> 14) & 0x3fff) + 1) }
  return (b.readUInt16LE(26) & 0x3fff) / (b.readUInt16LE(28) & 0x3fff)
}

declare const data: Record<string, Record<string, number>>
export { data }

export default {
  watch: ['../../../works/*/*.webp'],
  load: () => Object.fromEntries(readdirSync(works, { withFileTypes: true }).filter(d => d.isDirectory()).map(({ name }) => [
    name,
    Object.fromEntries(readdirSync(join(works, name)).filter(f => f.endsWith('.webp'))
      .map(f => [f, Number(verhaeltnis(join(works, name, f)).toFixed(3))])),
  ])),
}
