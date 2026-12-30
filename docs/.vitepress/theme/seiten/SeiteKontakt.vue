<script setup lang="ts">
// /kontakt für alte Links: Kopf, ein Stück Wiese und die Mailadresse. Im Menü führt Kontakt auf jeder Seite nach unten.
import './basis.css'
import SeiteKopf from './SeiteKopf.vue'
import SeiteFuss from './SeiteFuss.vue'
import { useSeitenwechsel } from './useSeitenwechsel'

const seitenwechsel = useSeitenwechsel()
</script>

<template>
  <div class="seite vp-raw" @click="seitenwechsel">
    <SeiteKopf />
    <main class="leer" />
    <SeiteFuss />
  </div>
</template>

<style scoped>
.seite { display: flex; flex-direction: column; }
.leer { flex: 1; }
</style>
