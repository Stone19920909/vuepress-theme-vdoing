<template>
  <div class="reading-stats" v-if="showStats">
    <span class="stat-item">
      <i class="iconfont icon-yanjing" title="阅读量"></i>
      <span class="stat-value">{{ readCount }}</span>
    </span>
    <span class="stat-item" v-if="avgTime > 0">
      <i class="iconfont icon-shijian" title="平均停留时间"></i>
      <span class="stat-value">{{ formattedAvgTime }}</span>
    </span>
  </div>
</template>

<script>
import { recordPageView, recordPageLeave, getArticleStats, formatTime, normalizePath } from '@theme/util/readingStats'

export default {
  name: 'ReadingStats',
  data() {
    return {
      readCount: 0,
      avgTime: 0,
      enterTime: null,
      currentPath: ''
    }
  },
  computed: {
    formattedAvgTime() {
      return formatTime(this.avgTime)
    },
    showStats() {
      return this.$frontmatter.article !== false && !this.$frontmatter.home
    }
  },
  created() {
    this.initStats()
  },
  mounted() {
    this.enterTime = Date.now()
    this.currentPath = this.$route.path
    
    window.addEventListener('beforeunload', this.handleBeforeUnload)
    document.addEventListener('visibilitychange', this.handleVisibilityChange)
  },
  beforeDestroy() {
    this.recordLeaveTime()
    window.removeEventListener('beforeunload', this.handleBeforeUnload)
    document.removeEventListener('visibilitychange', this.handleVisibilityChange)
  },
  watch: {
    '$route.path'(newPath, oldPath) {
      if (oldPath && oldPath !== newPath) {
        this.recordLeaveTime(oldPath)
      }
      this.enterTime = Date.now()
      this.currentPath = newPath
      this.initStats()
    }
  },
  methods: {
    initStats() {
      const path = this.$route.path
      const result = recordPageView(path)
      this.readCount = result.readCount
      this.avgTime = result.avgTime
      
      const stats = getArticleStats(path)
      if (stats) {
        this.readCount = stats.readCount
        this.avgTime = stats.avgTime
      }
    },
    recordLeaveTime(path = null) {
      if (this.enterTime) {
        const timeSpent = Date.now() - this.enterTime
        const targetPath = path || this.currentPath || this.$route.path
        if (timeSpent > 1000) {
          recordPageLeave(targetPath, timeSpent)
        }
        this.enterTime = null
      }
    },
    handleBeforeUnload() {
      this.recordLeaveTime()
    },
    handleVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        this.recordLeaveTime()
      } else if (document.visibilityState === 'visible') {
        this.enterTime = Date.now()
      }
    }
  }
}
</script>

<style lang="stylus" scoped>
.reading-stats
  display inline-block
  margin-left 20px
  font-size 0.8rem
  color #888
  
  .stat-item
    display inline-flex
    align-items center
    margin-right 15px
    
    &:last-child
      margin-right 0
    
    i
      margin-right 3px
      font-size 0.9rem
    
    .stat-value
      font-weight 500
</style>
