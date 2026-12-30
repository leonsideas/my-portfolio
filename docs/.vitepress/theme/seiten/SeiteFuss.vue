<script setup lang="ts">
import { useSiteLanguage } from '../composables/useSiteLanguage'
const { text, localizedPath } = useSiteLanguage()
</script>

<template>
  <footer id="kontakt" class="fuss">
    <p class="fuss__moin">Moin!:)<br /><a href="mailto:leon-albers@web.de">leon-albers@web.de</a></p>
    <a :href="localizedPath('/rechtliches')">{{ text('Impressum & Datenschutz', 'Legal notice & privacy') }}</a>
  </footer>
</template>

<style scoped>
.fuss { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; padding: 0 var(--rand) 24px; }
.fuss__moin { font-size: clamp(28px, 4.4vw, 68px); line-height: 1.08; letter-spacing: -0.02em; }
.fuss a:hover { text-decoration: underline; text-underline-offset: 0.12em; text-decoration-thickness: 0.06em; }
@media (max-width: 700px) { .fuss { flex-direction: column; align-items: flex-start; } }
</style>
