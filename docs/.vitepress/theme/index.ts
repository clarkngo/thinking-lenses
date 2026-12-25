import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import AppliedIn from './AppliedIn.vue'
import TopicList from './TopicList.vue'
import DsaRoad from './DsaRoad.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('AppliedIn', AppliedIn)
    app.component('TopicList', TopicList)
    app.component('DsaRoad', DsaRoad)
  }
} satisfies Theme
