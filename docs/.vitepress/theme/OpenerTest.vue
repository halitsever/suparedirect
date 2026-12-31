<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { withBase } from 'vitepress'

type Result = { opener: boolean; referrer: string }
const LINKS: { id: string; code: string; rel?: string }[] = [
  { id: 'plain', code: 'target="_blank"' },
  { id: 'noopener', code: 'target="_blank" rel="noopener"', rel: 'noopener' },
  { id: 'noreferrer', code: 'target="_blank" rel="noreferrer"', rel: 'noreferrer' },
  { id: 'both', code: 'target="_blank" rel="noopener noreferrer"', rel: 'noopener noreferrer' },
  { id: 'opener', code: 'target="_blank" rel="opener"', rel: 'opener' },
]
const POPUP = "window.open(url, '_blank')"

const results = reactive<Record<string, Result>>({})
const supported = ref(true)
let channel: BroadcastChannel | undefined

const address = (id: string) => `${withBase('/opener-test.html')}#${id}`
const popup = () => window.open(address('popup'), '_blank')

onMounted(() => {
  if (!('BroadcastChannel' in window)) {
    supported.value = false
    return
  }
  channel = new BroadcastChannel('opener-test')
  channel.onmessage = ({ data }) => {
    if (typeof data?.id === 'string') results[data.id] = { opener: Boolean(data.opener), referrer: String(data.referrer ?? '') }
  }
})
onBeforeUnmount(() => channel?.close())
</script>

<template>
  <div class="ot">
    <p class="ot-label">Open each link, then come back to this tab</p>
    <ul>
      <li v-for="link in LINKS" :key="link.id">
        <a :href="address(link.id)" target="_blank" :rel="link.rel"><code>{{ link.code }}</code></a>
        <p role="status">
          <template v-if="results[link.id]">
            <span>opener: <strong>{{ results[link.id].opener ? 'reachable' : 'null' }}</strong></span>
            <span>referrer: <strong>{{ results[link.id].referrer ? 'sent' : 'empty' }}</strong></span>
          </template>
          <span v-else>Not opened yet</span>
        </p>
      </li>
      <li>
        <button type="button" @click="popup"><code>{{ POPUP }}</code></button>
        <p role="status">
          <template v-if="results.popup">
            <span>opener: <strong>{{ results.popup.opener ? 'reachable' : 'null' }}</strong></span>
            <span>referrer: <strong>{{ results.popup.referrer ? 'sent' : 'empty' }}</strong></span>
          </template>
          <span v-else>Not opened yet</span>
        </p>
      </li>
    </ul>
    <p v-if="!supported" class="ot-note">Your browser cannot report back to this tab. Read the result in the tab that opens.</p>
  </div>
</template>

<style scoped>
.ot { margin: 24px 0; padding: 20px; border: 1px solid var(--sr-line-2); border-radius: 12px; background: var(--sr-bg-2); }
.ot p { margin: 0; font-size: 15px; }
.ot .ot-label { margin-bottom: 12px; font-size: 13px; font-weight: 600; color: var(--sr-ink-2); }
.ot ul { margin: 0; padding: 0; list-style: none; }
.ot li { display: grid; grid-template-columns: minmax(0, 1fr) 270px; gap: 6px 20px; align-items: center; margin: 0; padding: 8px 0; border-top: 1px solid var(--sr-line-2); }
.ot :is(a, button) { display: flex; align-items: center; min-height: 44px; padding: 6px 12px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); text-align: left; text-decoration: none; }
.ot :is(a, button):hover { border-color: var(--sr-violet); }
.ot :is(a, button):focus-visible { outline: 2px solid var(--sr-violet); outline-offset: 2px; }
.ot code { padding: 0; background: none; font-size: 14px; color: var(--sr-ink); overflow-wrap: anywhere; }
.ot li p { display: flex; flex-wrap: wrap; gap: 2px 16px; color: var(--sr-ink-2); }
.ot strong { color: var(--sr-ink); }
.ot .ot-note { margin-top: 12px; }
@media (max-width: 640px) { .ot { padding: 14px; } .ot li { grid-template-columns: 1fr; padding: 10px 0; } }
</style>
