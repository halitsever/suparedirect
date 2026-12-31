<script setup lang="ts">
import { computed, ref } from 'vue'
import { NOTES, SERVERS, hosts, rule, type Server } from './referer-rules'

const site = ref('example.com')
const server = ref<Server>('nginx')
const empty = ref(true)
const copied = ref(false)
const names = computed(() => hosts(site.value))
const code = computed(() => (names.value ? rule(server.value, names.value, empty.value) : ''))

async function copy() {
  await navigator.clipboard.writeText(code.value)
  copied.value = true
  setTimeout(() => (copied.value = false), 1500)
}
</script>

<template>
  <div class="rr">
    <label for="rr-site">Sites that may use your files</label>
    <input id="rr-site" v-model="site" type="text" spellcheck="false" autocapitalize="off" autocomplete="off">
    <label for="rr-server">Server</label>
    <select id="rr-server" v-model="server"><option v-for="name in SERVERS" :key="name">{{ name }}</option></select>
    <label class="rr-check"><input v-model="empty" type="checkbox"> Let requests without a Referer through</label>
    <p v-if="!empty" class="rr-warn">Visitors whose browser sends no Referer will get a 403, also on your own site.</p>
    <template v-if="names">
      <pre tabindex="0"><code>{{ code }}</code></pre>
      <div class="rr-foot">
        <button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
        <p>{{ NOTES[server] }}</p>
      </div>
    </template>
    <p v-else class="rr-warn" role="alert">Write host names, separated by commas: example.com, partner.example</p>
  </div>
</template>

<style scoped>
.rr { margin: 24px 0; padding: 20px; border: 1px solid var(--sr-line-2); border-radius: 12px; background: var(--sr-bg-2); }
.rr label { display: block; margin: 0 0 6px; font-size: 13px; font-weight: 600; color: var(--sr-ink-2); }
.rr input[type='text'], .rr select { width: 100%; height: 44px; margin-bottom: 16px; padding: 0 14px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-family: var(--vp-font-family-mono); font-size: 16px; }
.rr select { appearance: auto; }
.rr .rr-check { display: flex; gap: 8px; align-items: center; margin: 0; font-size: 15px; font-weight: 400; }
.rr :is(input, select, button, pre):focus-visible { outline: 2px solid var(--sr-violet); outline-offset: 2px; }
.rr p { margin: 0; font-size: 14px; line-height: 1.5; }
.rr .rr-warn { margin-top: 10px; color: var(--sr-ink-2); }
.rr pre { margin: 16px 0 0; padding: 14px; overflow-x: auto; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); }
.rr code { padding: 0; background: none; color: var(--sr-ink); font-size: 13px; line-height: 1.6; }
.rr-foot { display: flex; gap: 14px; align-items: center; margin-top: 12px; }
.rr button { flex: none; height: 40px; padding: 0 16px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-size: 14px; font-weight: 600; }
@media (max-width: 560px) { .rr { padding: 14px; } .rr select { padding: 0 8px; } }
</style>
