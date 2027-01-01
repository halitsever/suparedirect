<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { effect, script, target, type When } from './redirect-script'

const WHEN: [When, string][] = [['now', 'Right away'], ['delay', 'After a few seconds'], ['click', 'When a button is pressed']]
const to = ref('https://example.com/new-page')
const when = ref<When>('now')
const seconds = ref(3)
const back = ref(false)
const keep = ref(false)
const copied = ref(false)

const url = computed(() => target(to.value))
const options = computed(() => ({ to: url.value ?? '', when: when.value, seconds: Math.min(60, Math.max(1, Math.round(Number(seconds.value)) || 3)), back: back.value, keep: keep.value }))
const code = computed(() => (url.value ? script(options.value) : ''))

function pick() {
  // A visitor who pressed a button expects Back to return to it.
  back.value = when.value === 'click'
}

async function copy() {
  await navigator.clipboard.writeText(code.value)
  copied.value = true
  window.setTimeout(() => (copied.value = false), 1600)
}
</script>

<template>
  <div class="rs">
    <label for="rs-to">Send visitors to</label>
    <input id="rs-to" v-model="to" type="text" inputmode="url" spellcheck="false" autocapitalize="off" autocomplete="off">
    <div class="rs-pair">
      <div>
        <label for="rs-when">When</label>
        <select id="rs-when" v-model="when" @change="pick">
          <option v-for="[id, name] in WHEN" :key="id" :value="id">{{ name }}</option>
        </select>
      </div>
      <div v-if="when === 'delay'">
        <label for="rs-seconds">Seconds</label>
        <input id="rs-seconds" v-model="seconds" type="number" min="1" max="60">
      </div>
    </div>
    <label class="rs-check"><input v-model="back" type="checkbox"> Keep this page in the Back history</label>
    <label class="rs-check"><input v-model="keep" type="checkbox"> Pass on ?query and #section</label>
    <p v-if="!code" role="alert">Enter a web address such as https://example.com/new-page, or a path such as /new-page.</p>
    <template v-else>
      <div class="rs-head"><strong>HTML for your page</strong><button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button></div>
      <pre tabindex="0" aria-label="HTML for your page"><code>{{ code }}</code></pre>
      <p role="status">{{ effect(options) }}</p>
    </template>
    <p class="rs-small"><a :href="withBase('/redirect-test/start.html')" target="_blank" rel="noopener">Try what Back does in your own browser</a></p>
  </div>
</template>

<style scoped>
.rs { margin: 24px 0; padding: 20px; border: 1px solid var(--sr-line-2); border-radius: 12px; background: var(--sr-bg-2); }
.rs label { display: block; margin: 0 0 6px; font-size: 13px; font-weight: 600; color: var(--sr-ink-2); }
.rs input:not([type='checkbox']), .rs select { width: 100%; height: 44px; margin-bottom: 14px; padding: 0 14px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-size: 16px; }
.rs input:not([type='checkbox']) { font-family: var(--vp-font-family-mono); }
.rs select { appearance: auto; }
.rs-pair { display: grid; grid-template-columns: 2fr 1fr; gap: 0 14px; }
.rs-pair > :only-child { grid-column: 1 / -1; }
.rs .rs-check { display: flex; gap: 10px; align-items: center; min-height: 36px; font-size: 15px; font-weight: 400; color: var(--sr-ink); }
.rs-check input { width: 18px; height: 18px; accent-color: var(--sr-violet); }
.rs :focus-visible { outline: 2px solid var(--sr-violet); outline-offset: 2px; }
.rs-head { display: flex; align-items: center; justify-content: space-between; margin: 12px 0 8px; font-size: 14px; }
.rs-head button { min-height: 40px; padding: 6px 12px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-size: 14px; }
.rs pre { margin: 0; padding: 14px; overflow: auto; border-radius: 8px; background: var(--sr-bg); }
.rs pre code { padding: 0; background: none; color: var(--sr-ink); font-size: 13.5px; line-height: 1.6; }
.rs p { margin: 12px 0 0; font-size: 15px; line-height: 1.55; }
.rs .rs-small { font-size: 14px; }
@media (max-width: 560px) { .rs { padding: 14px; } }
</style>
