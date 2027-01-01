// Daten für Startseite und Index: Jahr, Bild und Video je Projekt.
// Der Index zeigt nur Material aus den Projekten selbst, keine Schaf-Cover. Ohne Bild (null) steht der Name in der Projektschrift.
// Bei Projekten mit Video ist das Bild dessen erstes Einzelbild, so geht das Startbild ohne Sprung ins Video über.
import objekte from '../../../works/Uebergangsobjekte/Leon2257-klein.webp'
import migration from './bilder/migration-tisch.webp'
import kilma from '../../../works/Kilma/Kilma3.webp'
import reefresh from './filme/reefresh-korallen.webp'
import reefreshFilm from './filme/reefresh-korallen.mp4'
import reefreshFilmKlein from './filme/reefresh-korallen-klein.mp4'
import klang from './filme/klanggestalten-lampe.webp'
import klangFilm from './filme/klanggestalten-lampe.mp4'
import klangFilmKlein from './filme/klanggestalten-lampe-klein.mp4'
import moi from './filme/moi.webp'
import moiFilm from './filme/moi.mp4'
import moiFilmKlein from './filme/moi-klein.mp4'
import stottern from './filme/stottern.webp'
import stotternFilm from './filme/stottern.mp4'
import stotternFilmKlein from './filme/stottern-klein.mp4'
import bison from './filme/bison.webp'
import bisonFilm from './filme/bison.mp4'
import bisonFilmKlein from './filme/bison-klein.mp4'
import lightAtNight from './bilder/lightatnight-titel.webp'

export const STATION_JAHRE: Record<string, string> = {
  Reefresh: '2026', Uebergangsobjekte: '2026', Portfolio: '2026',
  Klanggestalten: '2025', Migration: '2025', Moi: '2025',
  Kilma: '2024', Stottern: '2024', Uebersee: '2024', LightbyNight: '2023',
}

export const INDEX_BILDER: Record<string, string | null> = {
  Reefresh: reefresh,
  Uebergangsobjekte: objekte,
  Portfolio: null,
  Klanggestalten: klang,
  Migration: migration,
  Moi: moi,
  Kilma: kilma,
  Stottern: stottern,
  Uebersee: bison,
  LightbyNight: lightAtNight,
}

// klein ist fürs Handy: halb so breit, lädt schneller
export const INDEX_FILME: Record<string, { gross: string; klein: string } | undefined> = {
  Reefresh: { gross: reefreshFilm, klein: reefreshFilmKlein },
  Klanggestalten: { gross: klangFilm, klein: klangFilmKlein },
  Moi: { gross: moiFilm, klein: moiFilmKlein },
  Stottern: { gross: stotternFilm, klein: stotternFilmKlein },
  Uebersee: { gross: bisonFilm, klein: bisonFilmKlein },
}
