import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
// The dashboard's own pair: JetBrains Mono for figures, Inter for prose.
import '@fontsource-variable/jetbrains-mono/wght.css'
import '@fontsource-variable/inter/wght.css'
import './custom.css'
import Landing from './Landing.vue'
import LinkGenerator from './LinkGenerator.vue'
import PolicyCheck from './PolicyCheck.vue'
import RefererRules from './RefererRules.vue'
import RefreshTest from './RefreshTest.vue'
import LinkCheck from './LinkCheck.vue'
import OpenerTest from './OpenerTest.vue'
import PathForms from './PathForms.vue'
import RedirectScript from './RedirectScript.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Landing', Landing)
    app.component('LinkGenerator', LinkGenerator)
    app.component('PolicyCheck', PolicyCheck)
    app.component('RefererRules', RefererRules)
    app.component('RefreshTest', RefreshTest)
    app.component('LinkCheck', LinkCheck)
    app.component('OpenerTest', OpenerTest)
    app.component('PathForms', PathForms)
    app.component('RedirectScript', RedirectScript)
  },
} satisfies Theme
