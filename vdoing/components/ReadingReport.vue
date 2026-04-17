<template>
  <div class="reading-report">
    <div class="report-header">
      <h1>阅读分析报告</h1>
      <div class="report-actions">
        <button @click="refreshReport" class="btn-refresh">
          <i class="iconfont icon-shuaxin"></i> 刷新
        </button>
        <button @click="clearAllStats" class="btn-clear">
          <i class="iconfont icon-shanchu"></i> 清除数据
        </button>
      </div>
    </div>

    <div class="report-summary" v-if="report.summary">
      <div class="summary-card">
        <div class="summary-icon">
          <i class="iconfont icon-wenjian"></i>
        </div>
        <div class="summary-content">
          <div class="summary-value">{{ report.summary.totalArticles }}</div>
          <div class="summary-label">统计文章数</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">
          <i class="iconfont icon-yanjing"></i>
        </div>
        <div class="summary-content">
          <div class="summary-value">{{ report.summary.totalReads }}</div>
          <div class="summary-label">总阅读量</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">
          <i class="iconfont icon-shijian"></i>
        </div>
        <div class="summary-content">
          <div class="summary-value">{{ formattedTotalTime }}</div>
          <div class="summary-label">总停留时间</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">
          <i class="iconfont icon-pingjun"></i>
        </div>
        <div class="summary-content">
          <div class="summary-value">{{ formattedAvgTimePerRead }}</div>
          <div class="summary-label">平均阅读时长</div>
        </div>
      </div>
    </div>

    <div class="report-sections">
      <div class="section" v-if="report.topArticlesByReads && report.topArticlesByReads.length > 0">
        <h2 class="section-title">
          <i class="iconfont icon-remen"></i> 热门文章 (按阅读量)
        </h2>
        <div class="article-list">
          <div class="article-item" v-for="(article, index) in report.topArticlesByReads" :key="article.path">
            <div class="article-rank" :class="'rank-' + (index + 1)">
              {{ index + 1 }}
            </div>
            <div class="article-info">
              <router-link :to="article.path" class="article-title">
                {{ getArticleTitle(article.path) }}
              </router-link>
              <div class="article-meta">
                <span class="meta-item">
                  <i class="iconfont icon-yanjing"></i> {{ article.readCount }} 阅读
                </span>
                <span class="meta-item" v-if="article.avgTime > 0">
                  <i class="iconfont icon-shijian"></i> 平均 {{ formatTime(article.avgTime) }}
                </span>
                <span class="meta-item" v-if="article.totalTime > 0">
                  <i class="iconfont icon-zongji"></i> 总计 {{ formatTime(article.totalTime) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="section" v-if="report.topArticlesByTime && report.topArticlesByTime.length > 0">
        <h2 class="section-title">
          <i class="iconfont icon-zhuanzhu"></i> 最受关注文章 (按停留时间)
        </h2>
        <div class="article-list">
          <div class="article-item" v-for="(article, index) in report.topArticlesByTime" :key="article.path">
            <div class="article-rank" :class="'rank-' + (index + 1)">
              {{ index + 1 }}
            </div>
            <div class="article-info">
              <router-link :to="article.path" class="article-title">
                {{ getArticleTitle(article.path) }}
              </router-link>
              <div class="article-meta">
                <span class="meta-item">
                  <i class="iconfont icon-shijian"></i> 平均 {{ formatTime(article.avgTime) }}
                </span>
                <span class="meta-item">
                  <i class="iconfont icon-yanjing"></i> {{ article.readCount }} 阅读
                </span>
                <span class="meta-item" v-if="article.totalTime > 0">
                  <i class="iconfont icon-zongji"></i> 总计 {{ formatTime(article.totalTime) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="section" v-if="report.allArticles && report.allArticles.length > 0">
        <h2 class="section-title">
          <i class="iconfont icon-liebiao"></i> 所有文章统计
        </h2>
        <div class="article-table-wrapper">
          <table class="article-table">
            <thead>
              <tr>
                <th>文章标题</th>
                <th>阅读量</th>
                <th>平均停留时间</th>
                <th>总停留时间</th>
                <th>首次阅读</th>
                <th>最后阅读</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="article in report.allArticles" :key="article.path">
                <td>
                  <router-link :to="article.path" class="table-title">
                    {{ getArticleTitle(article.path) }}
                  </router-link>
                </td>
                <td>{{ article.readCount }}</td>
                <td>{{ formatTime(article.avgTime) }}</td>
                <td>{{ formatTime(article.totalTime) }}</td>
                <td>{{ formatDate(article.firstReadTime) }}</td>
                <td>{{ formatDate(article.lastReadTime) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="no-data" v-else>
        <i class="iconfont icon-wushuju"></i>
        <p>暂无阅读统计数据</p>
        <p class="hint">开始阅读文章后，数据将自动记录</p>
      </div>
    </div>
  </div>
</template>

<script>
import { getReadingReport, formatTime, clearStats } from '@theme/util/readingStats'

export default {
  name: 'ReadingReport',
  data() {
    return {
      report: {}
    }
  },
  computed: {
    formattedTotalTime() {
      return this.report.summary ? formatTime(this.report.summary.totalTime) : '0秒'
    },
    formattedAvgTimePerRead() {
      return this.report.summary ? formatTime(this.report.summary.avgTimePerRead) : '0秒'
    }
  },
  created() {
    this.refreshReport()
  },
  methods: {
    refreshReport() {
      this.report = getReadingReport()
    },
    clearAllStats() {
      if (confirm('确定要清除所有阅读统计数据吗？此操作不可恢复。')) {
        clearStats()
        this.refreshReport()
      }
    },
    getArticleTitle(path) {
      const page = this.$site.pages.find(p => p.path === path || p.regularPath === path)
      if (page) {
        return page.title || path
      }
      const normalizedPath = path.replace(/\/$/, '').replace(/^\//, '')
      const segments = normalizedPath.split('/')
      const lastSegment = segments[segments.length - 1]
      return lastSegment || path
    },
    formatTime(ms) {
      return formatTime(ms)
    },
    formatDate(timestamp) {
      if (!timestamp) return '-'
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    }
  }
}
</script>

<style lang="stylus" scoped>
.reading-report
  padding 2rem
  max-width 1200px
  margin 0 auto

.report-header
  display flex
  justify-content space-between
  align-items center
  margin-bottom 2rem
  padding-bottom 1rem
  border-bottom 2px solid $accentColor

  h1
    font-size 1.8rem
    color $textColor
    margin 0

.report-actions
  display flex
  gap 1rem

  button
    padding 0.5rem 1rem
    border none
    border-radius 4px
    cursor pointer
    font-size 0.9rem
    transition all 0.3s ease
    display flex
    align-items center
    gap 0.3rem

    &.btn-refresh
      background-color $accentColor
      color #fff

      &:hover
        background-color darken($accentColor, 10%)

    &.btn-clear
      background-color #ff4757
      color #fff

      &:hover
        background-color darken(#ff4757, 10%)

.report-summary
  display grid
  grid-template-columns repeat(auto-fit, minmax(200px, 1fr))
  gap 1.5rem
  margin-bottom 2rem

.summary-card
  display flex
  align-items center
  padding 1.5rem
  background #fff
  border-radius 8px
  box-shadow 0 2px 12px rgba(0, 0, 0, 0.08)
  transition transform 0.3s ease

  &:hover
    transform translateY(-3px)

.summary-icon
  width 50px
  height 50px
  border-radius 50%
  background linear-gradient(135deg, $accentColor, lighten($accentColor, 20%))
  display flex
  align-items center
  justify-content center
  margin-right 1rem

  i
    font-size 1.5rem
    color #fff

.summary-content
  flex 1

.summary-value
  font-size 1.8rem
  font-weight bold
  color $textColor
  line-height 1.2

.summary-label
  font-size 0.9rem
  color #888
  margin-top 0.3rem

.report-sections
  .section
    margin-bottom 2.5rem
    background #fff
    border-radius 8px
    padding 1.5rem
    box-shadow 0 2px 12px rgba(0, 0, 0, 0.08)

.section-title
  font-size 1.3rem
  color $textColor
  margin 0 0 1.5rem 0
  padding-bottom 0.8rem
  border-bottom 1px solid #eee
  display flex
  align-items center
  gap 0.5rem

  i
    color $accentColor

.article-list
  .article-item
    display flex
    align-items center
    padding 1rem
    border-bottom 1px solid #f5f5f5
    transition background-color 0.3s ease

    &:last-child
      border-bottom none

    &:hover
      background-color #f9f9f9

.article-rank
  width 30px
  height 30px
  border-radius 50%
  background #f0f0f0
  display flex
  align-items center
  justify-content center
  font-weight bold
  color #666
  margin-right 1rem
  flex-shrink 0

  &.rank-1
    background linear-gradient(135deg, #ffd700, #ffed4e)
    color #8b6914

  &.rank-2
    background linear-gradient(135deg, #c0c0c0, #e8e8e8)
    color #555

  &.rank-3
    background linear-gradient(135deg, #cd7f32, #daa520)
    color #fff

.article-info
  flex 1

.article-title
  font-size 1rem
  color $textColor
  text-decoration none
  font-weight 500

  &:hover
    color $accentColor

.article-meta
  margin-top 0.5rem
  display flex
  flex-wrap wrap
  gap 1rem

.meta-item
  font-size 0.85rem
  color #888
  display flex
  align-items center
  gap 0.3rem

  i
    font-size 0.9rem

.article-table-wrapper
  overflow-x auto

.article-table
  width 100%
  border-collapse collapse

  th, td
    padding 0.8rem 1rem
    text-align left
    border-bottom 1px solid #eee

  th
    background-color #f8f9fa
    font-weight 600
    color $textColor
    font-size 0.9rem

  td
    font-size 0.9rem
    color #555

  tr:hover
    background-color #f9f9f9

.table-title
  color $textColor
  text-decoration none

  &:hover
    color $accentColor

.no-data
  text-align center
  padding 4rem 2rem
  color #888

  i
    font-size 4rem
    color #ddd
    margin-bottom 1rem

  p
    margin 0.5rem 0

    &.hint
      font-size 0.9rem
      color #aaa

@media (max-width 768px)
  .reading-report
    padding 1rem

  .report-header
    flex-direction column
    align-items flex-start
    gap 1rem

  .report-summary
    grid-template-columns 1fr

  .article-meta
    gap 0.5rem

  .article-table
    th, td
      padding 0.5rem
      font-size 0.8rem
</style>
