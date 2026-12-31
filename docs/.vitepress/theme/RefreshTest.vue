<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'

type Chain = 'single' | 'first' | 'quiet'
type Hop = { page: string; referrer: string }
const CHAINS: [Chain, string][] = [['single', 'Single refresh'], ['first', 'Double refresh'], ['quiet', 'Single refresh with no-referrer']]
const NAMES: Record<string, string> = { single: 'Refresh page', first: 'First refresh page', second: 'Second refresh page', quiet: 'Refresh page', end: 'Destination' }

const frame = ref<HTMLIFrameElement>()
const running = ref<Chain | null>(null)
const shown = ref<Chain | null>(null)
const hops = ref<Hop[]>([])
const failed = ref(false)
let timer = 0

function run(chain: Chain) {
  window.clearTimeout(timer)
  running.value = shown.value = chain
  hops.value = []
  failed.value = false
  // The frame's own history entry is replaced, so the Back button still leaves the page.
  frame.value?.contentWindow?.location.replace(withBase(`/refresh-test/${chain}.html`))
  timer = window.setTimeout(() => { failed.value = true; running.value = null }, 8000)
}

function hear(event: MessageEvent) {
  if (event.source !== frame.value?.contentWindow || event.origin !== window.location.origin) return
  const page = event.data?.refreshTest
  if (!running.value || !(page in NAMES)) return
  hops.value.push({ page, referrer: event.data.referrer })
  if (page !== 'end') return
  window.clearTimeout(timer)
  running.value = null
}

const last = () => hops.value.find((hop) => hop.page === 'end')
const verdict = () => {
  const end = last()
  if (!end) return ''
  if (!end.referrer) return 'Your browser sent no referrer to the destination.'
  return shown.value === 'first'
    ? 'Your browser sent a referrer: the second refresh page. The page you started on is not in it, but the first refresh page did receive it.'
    : 'Your browser sent a referrer: the refresh page. The page you started on is not in it, but the refresh page did receive it.'
}

onMounted(() => window.addEventListener('message', hear))
onBeforeUnmount(() => { window.removeEventListener('message', hear); window.clearTimeout(timer) })
</script>

<template>
  <div class="rt">
    <p class="rt-label">Run a chain in your browser</p>
    <div class="rt-buttons">
      <button v-for="[id, name] in CHAINS" :key="id" type="button" :aria-pressed="shown === id" :disabled="running !== null" @click="run(id)">{{ name }}</button>
    </div>
    <div class="rt-out" role="status">
      <p v-if="!shown">Three small pages on this site refresh one after the other. Each one reports the referrer it received.</p>
      <p v-else-if="running">Running…</p>
      <p v-else-if="failed">The chain did not reach the last page. An extension or a browser setting may block automatic refreshes.</p>
      <template v-else>
        <p class="rt-verdict">{{ verdict() }}</p>
        <dl>
          <template v-for="hop in hops" :key="hop.page">
            <dt>{{ NAMES[hop.page] }} received</dt>
            <dd><code>{{ hop.referrer || '(empty)' }}</code></dd>
          </template>
        </dl>
      </template>
    </div>
    <iframe ref="frame" title="Refresh test pages" tabindex="-1" aria-hidden="true"></iframe>
  </div>
</template>

<style scoped>
.rt { margin: 24px 0; padding: 20px; border: 1px solid var(--sr-line-2); border-radius: 12px; background: var(--sr-bg-2); }
.rt p { margin: 0; font-size: 15px; }
.rt .rt-label { margin-bottom: 10px; font-size: 13px; font-weight: 600; color: var(--sr-ink-2); }
.rt-buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.rt button { min-height: 44px; padding: 8px 14px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-size: 15px; font-weight: 600; text-align: left; }
.rt button[aria-pressed='true'] { border-color: var(--sr-violet); }
.rt button:focus-visible { outline: 2px solid var(--sr-violet); outline-offset: 2px; }
.rt-out { min-height: 72px; }
.rt .rt-verdict { margin-bottom: 14px; font-weight: 600; }
.rt dl { margin: 0; }
.rt dt { font-size: 13px; color: var(--sr-ink-2); }
.rt dd { margin: 2px 0 12px; }
.rt dd code { font-size: 14px; overflow-wrap: anywhere; }
.rt iframe { position: absolute; width: 1px; height: 1px; border: 0; opacity: 0; pointer-events: none; }
@media (max-width: 560px) { .rt { padding: 14px; } }
</style>
