<script setup lang="ts">
import { computed, ref } from 'vue'
import { build, find } from './path-forms'

const mode = ref<'build' | 'find'>('build')
const service = ref('https://go.example')
const target = ref('https://example.org/search?q=a&lang=en#results')
const link = ref('')
const copied = ref('')
const forms = computed(() => build(service.value, target.value))
const found = computed(() => find(link.value))

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = text
  } catch {
    copied.value = ''
  }
}
</script>

<template>
  <div class="pf">
    <div class="pf-modes">
      <button type="button" :aria-pressed="mode === 'build'" @click="mode = 'build'">Write a redirect address</button>
      <button type="button" :aria-pressed="mode === 'find'" @click="mode = 'find'">See where one goes</button>
    </div>
    <template v-if="mode === 'build'">
      <label for="pf-service">Address of your redirect service</label>
      <input id="pf-service" v-model="service" type="text" inputmode="url" spellcheck="false" autocapitalize="off" autocomplete="off">
      <label for="pf-target">Where it should go</label>
      <input id="pf-target" v-model="target" type="text" inputmode="url" spellcheck="false" autocapitalize="off" autocomplete="off">
      <div class="pf-out" role="status">
        <template v-if="forms">
          <div v-for="[name, value] in [['Query form', forms.query], ['Path form', forms.path]]" :key="name" class="pf-row">
            <p class="pf-name">{{ name }}</p>
            <code>{{ value }}</code>
            <button type="button" :aria-label="`Copy the ${name}`" @click="copy(value)">{{ copied === value ? 'Copied' : 'Copy' }}</button>
          </div>
          <p class="pf-name">Watch out with the path form</p>
          <ul>
            <li v-for="note in forms.notes" :key="note">{{ note }}</li>
          </ul>
        </template>
        <p v-else>Enter two web addresses, for example https://go.example and https://example.org/page.</p>
      </div>
    </template>
    <template v-else>
      <label for="pf-link">Redirect address</label>
      <input id="pf-link" v-model="link" type="text" inputmode="url" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="https://go.example/https://example.org/page">
      <div v-if="link.trim()" class="pf-out" role="status">
        <template v-if="found">
          <p class="pf-name">It points to</p>
          <code>{{ found.target }}</code>
          <p>Found in {{ found.from }}. The link was not opened, so the server may still send you elsewhere.</p>
        </template>
        <p v-else>There is no second web address in this link. Short links keep the target on their server.</p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.pf { margin: 24px 0; padding: 20px; border: 1px solid var(--sr-line-2); border-radius: 12px; background: var(--sr-bg-2); }
.pf-modes { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.pf button { min-height: 40px; padding: 6px 12px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-size: 14px; }
.pf-modes button[aria-pressed='true'] { border-color: var(--sr-violet); }
.pf label { display: block; margin: 0 0 6px; font-size: 13px; font-weight: 600; color: var(--sr-ink-2); }
.pf input { width: 100%; height: 44px; margin-bottom: 14px; padding: 10px 14px; border: 1px solid var(--sr-line-2); border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-family: var(--vp-font-family-mono); font-size: 16px; }
.pf :focus-visible { outline: 2px solid var(--sr-violet); outline-offset: 2px; }
.pf p { margin: 0 0 8px; font-size: 15px; line-height: 1.55; }
.pf .pf-name { margin-bottom: 4px; font-weight: 600; }
.pf-row { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; align-items: center; margin-bottom: 14px; }
.pf-row .pf-name { grid-column: 1 / -1; }
.pf code { display: block; padding: 10px 12px; border-radius: 8px; background: var(--sr-bg); color: var(--sr-ink); font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
.pf-out > code { margin-bottom: 8px; }
.pf ul { margin: 0; padding-left: 20px; }
.pf li { margin: 0 0 6px; font-size: 15px; line-height: 1.55; overflow-wrap: anywhere; }
@media (max-width: 560px) { .pf { padding: 14px; } }
</style>
