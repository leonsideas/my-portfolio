import { useRouter } from 'vitepress'

// Links innerhalb der Website wechseln die Seite ohne Neuladen, dadurch blitzt nichts auf
export function useSeitenwechsel() {
  const router = useRouter()
  return (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const link = (e.target as Element).closest?.('a')
    if (!link || link.target || link.origin !== location.origin) return
    if (link.getAttribute('href')!.startsWith('#') || /\.\w+$/.test(link.pathname)) return // Anker und Dateien
    e.preventDefault()
    router.go(link.pathname + link.search + link.hash)
  }
}
