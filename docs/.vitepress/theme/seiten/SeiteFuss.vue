<script setup lang="ts">
import { useSiteLanguage } from '../composables/useSiteLanguage'
const { text, localizedPath } = useSiteLanguage()
</script>

<template>
  <footer id="kontakt" class="fuss">
    <p class="fuss__moin">Moin!:)<br /><a href="mailto:leon-albers@web.de">leon-albers@web.de</a>
      <a class="fuss__insta" href="https://www.instagram.com/leonsideas/" target="_blank" rel="me noopener" :aria-label="text('Instagram, öffnet in neuem Tab', 'Instagram, opens in a new tab')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="6" /><circle cx="12" cy="12" r="4.9" /><circle cx="17.9" cy="6.1" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </a>
    </p>
    <a :href="localizedPath('/rechtliches')">{{ text('Impressum & Datenschutz', 'Legal notice & privacy') }}</a>
  </footer>
</template>

<style scoped>
.fuss { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; padding: 0 var(--rand) 24px; }
.fuss__moin { font-size: clamp(28px, 4.4vw, 68px); line-height: 1.08; letter-spacing: -0.02em; }
.fuss__moin { white-space: nowrap; }
/* So hoch wie die Großbuchstaben und mit ihnen auf einer Linie, Strich so kräftig wie die Schrift */
.fuss__insta { display: inline-block; margin: -0.3em -0.2em -0.3em 0.08em; padding: 0.3em 0.2em !important; line-height: 0; }
.fuss__insta svg { width: 0.76em; height: 0.76em; vertical-align: -0.02em; }
@media (hover: hover) { .fuss__insta:hover { opacity: 0.55; } }
.fuss a:hover { text-decoration: underline; text-underline-offset: 0.12em; text-decoration-thickness: 0.06em; }
@media (max-width: 700px) { .fuss { flex-direction: column; align-items: flex-start; } }
</style>
