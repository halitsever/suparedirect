<script setup lang="ts">
import { computed, ref } from 'vue'
import { POLICIES, referer, webAddress, type Policy } from './referrer-policy'

const from = ref('https://example.com/reset?token=123')
const to = ref('https://partner.example/')
const policy = ref<Policy>('strict-origin-when-cross-origin')
const page = computed(() => webAddress(from.value))
const target = computed(() => webAddress(to.value))
const sent = computed(() => (page.value && target.value ? referer(page.value, target.value, policy.value) : null))
const why = computed(() => {
  if (!page.value || !target.value) return ''
  if (page.value.origin === target.value.origin) return 'Both addresses have the same origin.'
  if (page.value.protocol === 'https:' && target.value.protocol === 'http:') return 'The request goes from HTTPS down to HTTP.'
  return page.value.host === target.value.host ? 'Same host, but another scheme makes it another origin.' : 'The host or port differs, so this is another origin.'
})
const leaks = computed(() => Boolean(sent.value && page.value?.search && sent.value.includes(page.value.search) && page.value.origin !== target.value?.origin))
</script>

<template>
  <div class="pc">
    <label for="pc-from">Your page</label>
    <input id="pc-from" v-model="from" type="text" inputmode="url" spellcheck="false" autocapitalize="off" autocomplete="off">
    <label for="pc-to">The request goes to</label>
    <input id="pc-to" v-model="to" type="text" inputmode="url" spellcheck="false" autocapitalize="off" autocomplete="off">
    <label for="pc-policy">Referrer-Policy</label>
    <select id="pc-policy" v-model="policy"><option v-for="name in POLICIES" :key="name" :value="name">{{ name }}{{ name === 'strict-origin-when-cross-origin' ? ' (default)' : '' }}</option></select>
    <div class="pc-out" aria-live="polite">
      <template v-if="page && target">
        <p class="pc-sent"><code>{{ sent ? `Referer: ${sent}` : 'No Referer header' }}</code></p>
        <p>{{ why }}<template v-if="leaks"> The other site can read your query string.</template></p>
      </template>
      <p v-else>Write both as web addresses, for example https://example.com/page.</p>
    </div>
  </div>
</template>

<style scoped>
.pc { margin: 24px 0; padding: 20px; border: 1px solid var(--sr-line-2); border-radius: 12px; background: var(--sr-bg-2); }
.pc label { display: block; margin: 0 0 6px; font-size: 13px; font-weight: 600; color: var(--sr-ink-2); }
.pc input, .pc select { width: 100%; height: 44px; margin-bottom: 16px; padding: 0 14px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-family: var(--vp-font-family-mono); font-size: 16px; }
.pc select { appearance: auto; }
.pc input:focus-visible, .pc select:focus-visible { outline: 2px solid var(--sr-violet); outline-offset: 2px; }
.pc-out p { margin: 0; font-size: 15px; }
.pc-out .pc-sent { margin-bottom: 8px; }
.pc-sent code { font-size: 15px; overflow-wrap: anywhere; }
@media (max-width: 560px) { .pc { padding: 14px; } .pc select { padding: 0 8px; font-size: 16px; } }
</style>
