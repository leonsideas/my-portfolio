<script setup lang="ts">
// Impressum & Datenschutz im Look der übrigen Seiten. Texte wie in components/Rechtliches.vue.
import { onMounted } from 'vue'
import './basis.css'
import SeiteKopf from './SeiteKopf.vue'
import SeiteFuss from './SeiteFuss.vue'
import { useSeitenwechsel } from './useSeitenwechsel'
import { useSiteLanguage } from '../composables/useSiteLanguage'

const { text, isEnglish } = useSiteLanguage()
const seitenwechsel = useSeitenwechsel()
onMounted(() => { window.setTimeout(() => { document.title = text('Impressum & Datenschutz', 'Legal notice & privacy') + ' | Leon Albers' }, 0) })
</script>

<template>
  <div class="seite vp-raw" @click="seitenwechsel">
    <SeiteKopf />
    <main class="recht">
    <template v-if="!isEnglish">
      <section>
      <h1>Impressum</h1>

      <p><strong>Angaben gemäß § 5 TMG</strong></p>

      <p>Leon Albers</p>

      <p><strong>Kontakt</strong><br />
        E-Mail: <a href="mailto:leon-albers@web.de">leon-albers@web.de</a>
      </p>

      <p>
        <strong>Verantwortlich für den Inhalt gemäß § 55 Abs. 2 RStV</strong><br />
        Leon Albers
      </p>

      <p>
        Diese Website dient der privaten Präsentation meiner gestalterischen Arbeiten und Projekte.
        Sie verfolgt keine kommerziellen Zwecke und stellt kein Angebot für den Abschluss von Verträgen
        oder die Erbringung von Leistungen dar.
      </p>

      <h2>Haftung für Inhalte</h2>
      <p>
        Als Diensteanbieter bin ich gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten nach den
        allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG bin ich als Diensteanbieter jedoch
        nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach
        Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
      </p>

      <h2>Haftung für Links</h2>
      <p>
        Mein Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss
        habe. Deshalb kann ich für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte
        der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich.
      </p>

      <h2>Urheberrecht</h2>
      <p>
        Die durch mich erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen
        Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung
        außerhalb der Grenzen des Urheberrechtes bedürfen meiner schriftlichen Zustimmung.
      </p>

      <p>
        Schafaufnahme: „Sheep bleating“ von earthcalling, bearbeiteter Ausschnitt von Dcoetzee,
        gemeinfrei. <a href="https://commons.wikimedia.org/wiki/File:Sheep_bleating.ogg" target="_blank" rel="noopener noreferrer">Quelle und Lizenz</a>.
        Der optionale Deichklang wird erst nach dem Einschalten geladen und lokal abgespielt.
      </p>
      </section>
      <section>

      <h1>Datenschutzerklärung</h1>

      <h2>1. Allgemeines</h2>
      <p>
        Diese Website wird als privates Portfolio betrieben. Es werden keine Cookies gesetzt, kein
        Tracking und keine Analyse-Tools eingesetzt. Die Nutzung ist ohne Angabe personenbezogener
        Daten möglich.
      </p>

      <h2>2. Hosting</h2>
      <p>
        Diese Website wird über <strong>GitHub Pages</strong> gehostet. Anbieter ist die GitHub Inc.,
        88 Colin P Kelly Jr St, San Francisco, CA 94107, USA.
      </p>
      <p>
        Beim Aufruf der Seiten werden durch GitHub technisch notwendige Server-Logfiles erhoben
        (u. a. IP-Adresse, Datum/Uhrzeit, angefragte Ressource, Browser-Typ). Diese Daten werden von
        GitHub zur Bereitstellung und Sicherheit des Dienstes verarbeitet. Details:
        <a
          href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
          target="_blank"
          rel="noopener noreferrer"
        >GitHub Privacy Statement</a>.
      </p>
      <p>
        Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren
        Bereitstellung der Website).
      </p>

      <h2>3. Kontaktaufnahme</h2>
      <p>
        Wenn du mir eine E-Mail schreibst, werden die von dir angegebenen Daten (E-Mail-Adresse, Name,
        Nachricht) ausschließlich zur Bearbeitung der Anfrage verwendet und nicht an Dritte
        weitergegeben. Eine Löschung erfolgt, sobald die Anfrage erledigt ist und keine gesetzlichen
        Aufbewahrungspflichten entgegenstehen.
      </p>
      <p>Rechtsgrundlage: Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO.</p>

      <h2>4. Externe Links</h2>
      <p>
        Diese Website enthält Links zu externen Angeboten (z. B. Instagram). Für deren Inhalte und
        Datenschutzpraxis sind ausschließlich die jeweiligen Betreiber verantwortlich.
      </p>

      <h2>5. Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
        Datenübertragbarkeit und Widerspruch. Zudem besteht ein Beschwerderecht bei der zuständigen
        Aufsichtsbehörde (in Bremen: Die Landesbeauftragte für Datenschutz und Informationsfreiheit
        der Freien Hansestadt Bremen).
      </p>
      <p>
        Für alle Anfragen kannst du dich per E-Mail an mich wenden:
        <a href="mailto:leon-albers@web.de">leon-albers@web.de</a>
      </p>
      </section>
    </template>
    <template v-else>
      <section>
      <h1>Legal notice</h1>
      <p><strong>Information pursuant to section 5 TMG</strong></p>
      <p>Leon Albers</p>
      <p><strong>Contact</strong><br />Email: <a href="mailto:leon-albers@web.de">leon-albers@web.de</a></p>
      <p><strong>Responsible for content pursuant to section 55(2) RStV</strong><br />Leon Albers</p>
      <p>This website is a private presentation of my design work and projects. It has no commercial purpose and does not constitute an offer to enter into contracts or provide services.</p>
      <h2>Liability for content</h2>
      <p>As a service provider, I am responsible for my own content on these pages under general law in accordance with section 7(1) TMG. Under sections 8 to 10 TMG, however, I am not obliged to monitor third-party information that is transmitted or stored, or to investigate circumstances indicating unlawful activity.</p>
      <h2>Liability for links</h2>
      <p>This website contains links to external third-party websites over whose content I have no control. I therefore cannot accept responsibility for that content. The respective provider or operator is responsible for the content of linked pages.</p>
      <h2>Copyright</h2>
      <p>The content and works I have created on this website are subject to German copyright law. Reproduction, editing, distribution or use beyond the limits of copyright law requires my written permission.</p>
      <p>Sheep recording: “Sheep bleating” by earthcalling, excerpted by Dcoetzee, released into the public domain. <a href="https://commons.wikimedia.org/wiki/File:Sheep_bleating.ogg" target="_blank" rel="noopener noreferrer">Source and licence</a>. The optional dike sound is loaded and played locally only after it is enabled.</p>
      </section>
      <section>
      <h1>Privacy policy</h1>
      <h2>1. General information</h2>
      <p>This website is a private portfolio. It sets no cookies and uses no tracking or analytics tools. You can use it without providing personal information.</p>
      <h2>2. Hosting</h2>
      <p>This website is hosted on <strong>GitHub Pages</strong>, provided by GitHub Inc., 88 Colin P Kelly Jr St, San Francisco, CA 94107, USA.</p>
      <p>When you visit the website, GitHub collects technically necessary server logs, including your IP address, date and time, requested resource and browser type. GitHub processes this data to provide and secure the service. Details: <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub Privacy Statement</a>.</p>
      <p>Legal basis: Article 6(1)(f) GDPR, the legitimate interest in providing a secure website.</p>
      <h2>3. Contact by email</h2>
      <p>If you email me, the information you provide, including your email address, name and message, is used only to respond to your enquiry and is not shared with third parties. It is deleted once the enquiry has been resolved and no statutory retention obligations apply.</p>
      <p>Legal basis: Article 6(1)(b) or (f) GDPR.</p>
      <h2>4. External links</h2>
      <p>This website contains links to external services, such as Instagram. Their respective operators are solely responsible for their content and privacy practices.</p>
      <h2>5. Your rights</h2>
      <p>You have the right to access, rectification, erasure, restriction of processing, data portability and objection. You may also lodge a complaint with the competent supervisory authority: in Bremen, the State Commissioner for Data Protection and Freedom of Information of the Free Hanseatic City of Bremen.</p>
      <p>For any enquiries, please email <a href="mailto:leon-albers@web.de">leon-albers@web.de</a>.</p>
      </section>
    </template>
    </main>
    <SeiteFuss />
  </div>
</template>

<style scoped>
.recht { padding: 28px var(--rand) 140px; }
.recht section { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); column-gap: var(--spalte); margin-bottom: 96px; font-size: 17px; line-height: 1.5; }
.recht h1 { grid-column: 1 / -1; margin-bottom: 40px !important; font-size: clamp(34px, 5.4vw, 84px); line-height: 1.04; letter-spacing: -0.035em; hyphens: manual; }
/* Überschriften links, Text ab der dritten Spalte wie auf den Projektseiten */
.recht h2 { grid-column: 1 / span 2; margin-top: 28px !important; color: var(--leise); }
.recht p { grid-column: 3 / -1; max-width: 38em; margin-bottom: 14px !important; }
.recht h2 + p { margin-top: 28px !important; }
.recht strong { font-weight: 500; }
.recht a { text-decoration: underline; text-underline-offset: 0.2em; overflow-wrap: anywhere; }

@media (max-width: 700px) {
  .recht { padding-top: 16px; padding-bottom: 72px; }
  .recht section { display: block; margin-bottom: 64px; }
  .recht h1 { margin-bottom: 24px !important; }
  .recht h2 + p { margin-top: 6px !important; }
}
</style>
