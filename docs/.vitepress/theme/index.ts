import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import AppliedIn from './AppliedIn.vue'
import TopicList from './TopicList.vue'
import DsaRoad from './DsaRoad.vue'
import Checkpoint from './Checkpoint.vue'
import FillTemplate from './FillTemplate.vue'
import FreeRecall from './FreeRecall.vue'
import ReviewDeck from './ReviewDeck.vue'
import BisectGame from './BisectGame.vue'
import PracticeSet from './PracticeSet.vue'
import GraphPlay from './GraphPlay.vue'
import TreePlay from './TreePlay.vue'
import HeapPlay from './HeapPlay.vue'
import QueensGame from './QueensGame.vue'
import RankGame from './RankGame.vue'
import ArrayPlay from './ArrayPlay.vue'
import ChoicePlay from './ChoicePlay.vue'
import LabPlay from './LabPlay.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('AppliedIn', AppliedIn)
    app.component('TopicList', TopicList)
    app.component('DsaRoad', DsaRoad)
    app.component('Checkpoint', Checkpoint)
    app.component('FillTemplate', FillTemplate)
    app.component('FreeRecall', FreeRecall)
    app.component('ReviewDeck', ReviewDeck)
    app.component('BisectGame', BisectGame)
    app.component('PracticeSet', PracticeSet)
    app.component('GraphPlay', GraphPlay)
    app.component('TreePlay', TreePlay)
    app.component('HeapPlay', HeapPlay)
    app.component('QueensGame', QueensGame)
    app.component('RankGame', RankGame)
    app.component('ArrayPlay', ArrayPlay)
    app.component('ChoicePlay', ChoicePlay)
    app.component('LabPlay', LabPlay)
  }
} satisfies Theme
