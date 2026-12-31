<script setup lang="ts">
import { ref, watch } from 'vue'
import { readLinks, type Kind, type Link, type Report } from './link-check'

type Filter = 'out' | 'marked' | 'plain' | 'notes' | 'own'
const EXAMPLE = `<a href="/pricing" rel="nofollow">Pricing</a>
<a href="https://shop.example/" rel="sponsored">Partner shop</a>
<a href="https://news.example/story">A good story</a>
<a href="https://forum.example/u/7" rel="ugc nofollow">their site</a>
<a href="https://blog.example/" rel="dofollow">Blog</a>`
const FILTERS: [Filter, string, (link: Link) => boolean][] = [
  ['out', 'To other sites', (l) => !l.own],
  ['plain', 'Other sites, normal', (l) => !l.own && l.kind === 'normal'],
  ['marked', 'Other sites, marked', (l) => !l.own && l.kind !== 'normal'],
  ['own', 'Your own site', (l) => l.own],
  ['notes', 'To check', (l) => l.notes.length > 0],
]
const SAYS: Record<Kind, string> = {
  normal: 'Normal link. Google can follow it and count it.',
  nofollow: 'nofollow. A hint not to follow it or count it.',
  sponsored: 'sponsored. Marked as an ad or paid link.',
  ugc: 'ugc. Marked as posted by a visitor.',
}
const LIMIT = 50

const html = ref('')
const page = ref('')
const report = ref<Report | null>(null)
const filter = ref<Filter>('out')
const all = ref(false)

// Parsed after mounting only, because the server has no DOMParser.
watch([html, page], () => {
  report.value = html.value.trim() ? readLinks(html.value, page.value) : null
  all.value = false
  if (report.value && !count(filter.value)) filter.value = FILTERS.find(([id]) => count(id))?.[0] ?? 'out'
})
const test = (id: Filter) => FILTERS.find(([name]) => name === id)![2]
const count = (id: Filter) => report.value?.links.filter(test(id)).length ?? 0
const list = () => report.value?.links.filter(test(filter.value)) ?? []
</script>

<template>
  <div class="lc">
    <label for="lc-html">Paste the HTML of a page or a link</label>
    <textarea id="lc-html" v-model="html" rows="5" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="<a href=&quot;https://example.com/&quot; rel=&quot;nofollow&quot;>…</a>"></textarea>
    <p class="lc-hint">Open the page, press Ctrl+U (Option+Command+U on a Mac), select all and copy. Nothing is sent anywhere. <button v-if="!html" type="button" @click="html = EXAMPLE">Try an example</button></p>
    <label for="lc-page">Address of the page (optional)</label>
    <input id="lc-page" v-model="page" type="text" inputmode="url" spellcheck="false" autocapitalize="off" autocomplete="off" :placeholder="report?.host || 'https://example.com/post'">
    <div v-if="report" class="lc-out" role="status">
      <p v-if="!report.links.length">No links to web pages in this text.</p>
      <template v-else>
        <p v-if="report.pageNofollow" class="lc-warn">This page has a robots meta tag with nofollow. It applies to every link on it.</p>
        <div class="lc-filters">
          <button v-for="[id, name] in FILTERS" :key="id" type="button" :aria-pressed="filter === id" :disabled="!count(id)" @click="filter = id; all = false">{{ name }} <b>{{ count(id) }}</b></button>
        </div>
        <ul>
          <li v-for="(link, i) in all ? list() : list().slice(0, LIMIT)" :key="i">
            <p class="lc-text">{{ link.text.slice(0, 120) }}</p>
            <p class="lc-href">{{ link.href.length > 120 ? link.href.slice(0, 120) + '…' : link.href }}</p>
            <p>{{ report.pageNofollow && link.kind === 'normal' ? 'No rel value, but the page itself says nofollow.' : SAYS[link.kind] }}</p>
            <p v-for="note in link.notes" :key="note" class="lc-warn">{{ note }}</p>
          </li>
        </ul>
        <button v-if="!all && list().length > LIMIT" type="button" @click="all = true">Show all {{ list().length }}</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.lc { margin: 24px 0; padding: 20px; border: 1px solid var(--sr-line-2); border-radius: 12px; background: var(--sr-bg-2); }
.lc label { display: block; margin: 0 0 6px; font-size: 13px; font-weight: 600; color: var(--sr-ink-2); }
.lc textarea, .lc input { width: 100%; padding: 10px 14px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-family: var(--vp-font-family-mono); font-size: 16px; line-height: 1.5; }
.lc textarea { display: block; resize: vertical; }
.lc input { height: 44px; }
.lc :focus-visible { outline: 2px solid var(--sr-violet); outline-offset: 2px; }
.lc p { margin: 0; font-size: 15px; line-height: 1.55; }
.lc .lc-hint { margin: 8px 0 16px; font-size: 14px; color: var(--sr-ink-2); }
.lc-hint button { color: var(--sr-violet-hi); text-decoration: underline; }
.lc-out { margin-top: 20px; }
.lc-filters { display: flex; flex-wrap: wrap; gap: 8px; }
.lc-filters button, .lc-out > button { min-height: 40px; padding: 6px 12px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-size: 14px; }
.lc-filters button[aria-pressed='true'] { border-color: var(--sr-violet); }
.lc-filters button:disabled { opacity: 0.45; }
.lc-filters b { margin-left: 4px; font-family: var(--vp-font-family-mono); }
.lc ul { max-height: 460px; margin: 16px 0 0; padding: 0; overflow-y: auto; list-style: none; }
.lc li { margin: 0; padding: 12px 0; border-top: 1px solid var(--sr-line-2); }
.lc .lc-text { font-weight: 600; overflow-wrap: anywhere; }
.lc .lc-href { font-family: var(--vp-font-family-mono); font-size: 13px; color: var(--sr-ink-2); overflow-wrap: anywhere; }
.lc .lc-warn { margin-top: 6px; padding-left: 10px; border-left: 2px solid var(--sr-violet); }
.lc-out > .lc-warn { margin: 0 0 14px; }
@media (max-width: 560px) { .lc { padding: 14px; } }
</style>
