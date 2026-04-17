<template>
  <div :class="['recommendation-list', { 'no-recommendation-list': !isShowRecommendation }]">
    <div class="recommendation-title">
      <span class="iconfont icon-tuijian">为你推荐</span>
    </div>
    <div class="recommendation-wrapper">
      <dl v-for="(item, index) in recommendedPosts" :key="index">
        <dd>{{ getNum(index) }}</dd>
        <dt>
          <router-link :to="item.path">
            <div>
              {{ item.title }}
              <span class="title-tag" v-if="item.frontmatter.titleTag">
                {{ item.frontmatter.titleTag }}
              </span>
            </div>
          </router-link>
          <span class="date">{{ getDate(item) }}</span>
        </dt>
      </dl>
    </div>
    
    <div v-if="hasReadingHistory" class="reading-history-section">
      <div class="history-title">
        <span class="iconfont icon-lishi">阅读历史</span>
        <button @click="clearHistory" class="clear-history-btn">清除历史</button>
      </div>
      <div class="history-wrapper">
        <dl v-for="(item, index) in readingHistory.slice(0, 5)" :key="index">
          <dd>{{ getNum(index) }}</dd>
          <dt>
            <router-link :to="item.path">
              <div>{{ item.title }}</div>
            </router-link>
          </dt>
        </dl>
      </div>
    </div>
  </div>
</template>

<script>
import { 
  getReadingHistory, 
  getRecommendedPosts, 
  getRelatedPosts, 
  addToReadingHistory,
  clearReadingHistory 
} from '../util/recommendation'
import { filterPosts } from '../util/postData'

export default {
  name: 'Recommendation',
  props: {
    length: {
      type: [String, Number],
      default: 5
    },
    showHistory: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      posts: [],
      currentPage: {},
      recommendedPosts: [],
      readingHistory: []
    }
  },
  created() {
    this.posts = filterPosts(this.$site.pages)
    this.currentPage = this.$page
    this.updateReadingHistory()
    this.updateRecommendations()
  },
  computed: {
    isShowRecommendation() {
      const { frontmatter } = this.$page
      const recommendationConfig = this.$themeConfig.recommendation
      
      if (recommendationConfig === false) {
        return false
      }
      
      if (frontmatter.recommendation === false) {
        return false
      }
      
      return frontmatter.article !== false
    },
    hasReadingHistory() {
      return this.showHistory && this.readingHistory.length > 0
    }
  },
  methods: {
    updateReadingHistory() {
      if (this.currentPage.path) {
        addToReadingHistory(this.currentPage)
      }
      this.readingHistory = getReadingHistory()
    },
    updateRecommendations() {
      const relatedPosts = getRelatedPosts(this.posts, this.currentPage, 3)
      const recommendedPosts = getRecommendedPosts(this.posts, this.currentPage, this.length)
      
      const relatedPaths = new Set(relatedPosts.map(p => p.path))
      const additionalRecommended = recommendedPosts.filter(p => !relatedPaths.has(p.path))
      
      this.recommendedPosts = [
        ...relatedPosts,
        ...additionalRecommended
      ].slice(0, this.length)
    },
    getNum(index) {
      return index < 9 ? '0' + (index + 1) : index + 1
    },
    getDate(item) {
      return item.frontmatter.date ? item.frontmatter.date.split(" ")[0].slice(5, 10) : ''
    },
    clearHistory() {
      if (confirm('确定要清除所有阅读历史吗？')) {
        clearReadingHistory()
        this.readingHistory = []
        this.updateRecommendations()
      }
    }
  },
  watch: {
    $route() {
      this.currentPage = this.$page
      this.updateReadingHistory()
      this.updateRecommendations()
    }
  }
}
</script>

<style lang='stylus'>
.recommendation-list
  padding 1rem 2rem
  @media (max-width $MQNarrow)
    padding 1rem 1.5rem
  &.no-recommendation-list
    display none
  .recommendation-title, .history-title
    border-bottom 1px solid var(--borderColor)
    font-size 1.3rem
    padding 1rem
    display flex
    justify-content space-between
    align-items center
    span
      font-size 1.2rem
      color var(--textColor)
      opacity 0.9
      &:before
        margin-right 0.4rem
        font-size 1.1rem
  .clear-history-btn
    font-size 0.85rem
    color #999
    background none
    border none
    cursor pointer
    padding 0.2rem 0.5rem
    border-radius 3px
    transition all 0.3s
    &:hover
      color #F17229
      background rgba(241, 114, 41, 0.1)
  .recommendation-wrapper, .history-wrapper
    overflow hidden
    dl
      border-bottom 1px dotted var(--borderColor)
      float left
      display flex
      padding 8px 0
      margin 0
      height 45px
      width 100%
      dd
        font-size 1.1rem
        color #F17229
        width 50px
        text-align center
        margin 0
        line-height 45px
      dt
        flex 1
        display flex
        a
          color var(--textColor)
          flex 1
          display flex
          height 45px
          align-items center
          font-weight normal
          div
            overflow hidden
            white-space normal
            text-overflow ellipsis
            display -webkit-box
            -webkit-line-clamp 2
            -webkit-box-orient vertical
            .title-tag
              border 1px solid $activeColor
              color $activeColor
              font-size 0.8rem
              padding 0 0.35rem
              border-radius 0.2rem
              margin-left 0rem
              transform translate(0, -0.05rem)
              display inline-block
          &:hover
            text-decoration underline
        .date
          width 50px
          margin-right 15px
          color #999
          text-align right
          font-size 0.9rem
          line-height 45px
  .reading-history-section
    margin-top 1.5rem
    padding-top 1rem
    border-top 1px solid var(--borderColor)
</style>
