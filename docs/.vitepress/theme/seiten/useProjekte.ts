import { computed } from 'vue'
import { useSiteLanguage } from '../composables/useSiteLanguage'
import { compareProjectsByYear } from '../data/projectOrder'
import { STATION_JAHRE, INDEX_BILDER, INDEX_FILME } from './projekte'

const seiten = import.meta.glob(['../../../works/*/index.md', '../../../en/works/*/index.md'], {
  eager: true,
  import: '__pageData',
}) as Record<string, { frontmatter: Record<string, any> }>

// Alle Projekte in Reihenfolge der Seite, in der aktuellen Sprache. 
export function useProjekte() {
  const { isEnglish, localizedPath } = useSiteLanguage()
  return computed(() => Object.keys(STATION_JAHRE).map((slug) => {
    const fm = seiten[`../../../${isEnglish.value ? 'en/' : ''}works/${slug}/index.md`]?.frontmatter ?? {}
    return {
      slug,
      fm,
      title: slug === 'Reefresh' ? 'Reefresh' : String(fm.title ?? slug),
      year: STATION_JAHRE[slug],
      format: String(fm.format ?? ''),
      href: localizedPath(`/works/${slug}/`),
      bild: INDEX_BILDER[slug],
      film: INDEX_FILME[slug],
    }
  }).sort(compareProjectsByYear))
}
