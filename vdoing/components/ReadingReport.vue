<template>
  <div class="reading-report-page">
    <main class="page">
      <div class="theme-vdoing-wrapper">
        <div class="placeholder" />
        <div class="content-wrapper">
          <div class="reading-report">
            <div class="report-header">
              <h1 class="report-title">
                <i class="iconfont icon-tongji"></i> 阅读分析报告
              </h1>
              <div class="report-actions">
                <button @click="refreshReport" class="btn btn-refresh">
                  <i class="iconfont icon-shuaxin"></i> 刷新数据
                </button>
                <button @click="clearAllStats" class="btn btn-clear">
                  <i class="iconfont icon-shanchu"></i> 清除数据
                </button>
              </div>
            </div>

            <div class="report-summary" v-if="report.summary && report.summary.totalReads > 0">
              <div class="summary-card" v-for="item in summaryCards" :key="item.label">
                <div class="summary-icon" :style="{ background: item.gradient }">
                  <i class="iconfont" :class="item.icon"></i>
                </div>
                <div class="summary-content">
                  <div class="summary-value">{{ item.value }}</div>
                  <div class="summary-label">{{ item.label }}</div>
                </div>
              </div>
            </div>

            <div class="report-content">
              <div class="section" v-if="report.topArticlesByReads && report.topArticlesByReads.length > 0">
                <div class="section-header">
                  <h2 class="section-title">
                    <i class="iconfont icon-remen"></i> 热门文章 TOP 10
                    <span class="section-subtitle">按阅读量排序</span>
                  </h2>
                </div>
                <div class="article-list">
                  <div 
                    class="article-item" 
                    v-for="(article, index) in report.topArticlesByReads" 
                    :key="article.path"
                    :class="{ 'top-three': index < 3 }"
                  >
                    <div class="article-rank" :class="'rank-' + (index + 1)">
                      <span v-if="index < 3" class="rank-icon">
                        <i class="iconfont" :class="getRankIcon(index)"></i>
                      </span>
                      <span v-else>{{ index + 1 }}</span>
                    </div>
                    <div class="article-main">
                      <router-link :to="article.path" class="article-title">
                        {{ getArticleTitle(article) }}
                      </router-link>
                      <div class="article-stats">
                        <span class="stat-item">
                          <i class="iconfont icon-yanjing"></i>
                          <span class="stat-number">{{ article.readCount }}</span>
                          <span class="stat-text">阅读</span>
                        </span>
                        <span class="stat-item" v-if="article.avgTime > 0">
                          <i class="iconfont icon-shijian"></i>
                          <span class="stat-number">{{ formatTime(article.avgTime) }}</span>
                          <span class="stat-text">平均停留</span>
                        </span>
                        <span class="stat-item" v-if="article.totalTime > 0">
                          <i class="iconfont icon-zongji"></i>
                          <span class="stat-number">{{ formatTime(article.totalTime) }}</span>
                          <span class="stat-text">总停留</span>
                        </span>
                      </div>
                    </div>
                    <div class="article-trend">
                      <div class="trend-bar">
                        <div 
                          class="trend-fill" 
                          :style="{ width: getReadPercent(article.readCount, maxReads) + '%' }"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="section" v-if="report.topArticlesByTime && report.topArticlesByTime.length > 0">
                <div class="section-header">
                  <h2 class="section-title">
                    <i class="iconfont icon-zhuanzhu"></i> 最受关注文章 TOP 10
                    <span class="section-subtitle">按平均停留时间排序</span>
                  </h2>
                </div>
                <div class="article-list">
                  <div 
                    class="article-item" 
                    v-for="(article, index) in report.topArticlesByTime" 
                    :key="article.path"
                    :class="{ 'top-three': index < 3 }"
                  >
                    <div class="article-rank" :class="'rank-' + (index + 1)">
                      <span v-if="index < 3" class="rank-icon">
                        <i class="iconfont" :class="getRankIcon(index)"></i>
                      </span>
                      <span v-else>{{ index + 1 }}</span>
                    </div>
                    <div class="article-main">
                      <router-link :to="article.path" class="article-title">
                        {{ getArticleTitle(article) }}
                      </router-link>
                      <div class="article-stats">
                        <span class="stat-item">
                          <i class="iconfont icon-shijian"></i>
                          <span class="stat-number highlight">{{ formatTime(article.avgTime) }}</span>
                          <span class="stat-text">平均停留</span>
                        </span>
                        <span class="stat-item">
                          <i class="iconfont icon-yanjing"></i>
                          <span class="stat-number">{{ article.readCount }}</span>
                          <span class="stat-text">阅读</span>
                        </span>
                        <span class="stat-item" v-if="article.totalTime > 0">
                          <i class="iconfont icon-zongji"></i>
                          <span class="stat-number">{{ formatTime(article.totalTime) }}</span>
                          <span class="stat-text">总停留</span>
                        </span>
                      </div>
                    </div>
                    <div class="article-trend">
                      <div class="trend-bar">
                        <div 
                          class="trend-fill trend-fill-time" 
                          :style="{ width: getTimePercent(article.avgTime, maxAvgTime) + '%' }"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="section" v-if="report.allArticles && report.allArticles.length > 0">
                <div class="section-header">
                  <h2 class="section-title">
                    <i class="iconfont icon-liebiao"></i> 所有文章统计
                    <span class="section-subtitle">共 {{ report.allArticles.length }} 篇文章</span>
                  </h2>
                </div>
                <div class="table-wrapper">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th class="col-title">文章标题</th>
                        <th class="col-num">阅读量</th>
                        <th class="col-num">平均停留</th>
                        <th class="col-num">总停留</th>
                        <th class="col-date">首次阅读</th>
                        <th class="col-date">最后阅读</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="article in report.allArticles" :key="article.path">
                        <td class="col-title">
                          <router-link :to="article.path" class="table-link">
                            <i class="iconfont icon-wenjian"></i>
                            {{ getArticleTitle(article) }}
                          </router-link>
                        </td>
                        <td class="col-num">
                          <span class="badge read-badge">{{ article.readCount }}</span>
                        </td>
                        <td class="col-num">{{ formatTime(article.avgTime) }}</td>
                        <td class="col-num">{{ formatTime(article.totalTime) }}</td>
                        <td class="col-date">{{ formatDate(article.firstReadTime) }}</td>
                        <td class="col-date">{{ formatDate(article.lastReadTime) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="empty-state" v-else>
                <div class="empty-icon">
                  <i class="iconfont icon-wushuju"></i>
                </div>
                <h3 class="empty-title">暂无阅读统计数据</h3>
                <p class="empty-desc">开始阅读文章后，数据将自动记录</p>
                <div class="empty-tips">
                  <p><i class="iconfont icon-tishi"></i> 提示：</p>
                  <ul>
                    <li>访问任意文章页面会自动记录阅读量</li>
                    <li>在页面停留超过1秒会记录停留时间</li>
                    <li>同一会话内重复访问不会重复计数</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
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
    summaryCards() {
      if (!this.report.summary) return []
      return [
        {
          icon: 'icon-wenjian',
          value: this.report.summary.totalArticles,
          label: '统计文章数',
          gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        },
        {
          icon: 'icon-yanjing',
          value: this.report.summary.totalReads,
          label: '总阅读量',
          gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
        },
        {
          icon: 'icon-shijian',
          value: this.formattedTotalTime,
          label: '总停留时间',
          gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
        },
        {
          icon: 'icon-pingjun',
          value: this.formattedAvgTimePerRead,
          label: '平均阅读时长',
          gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
        }
      ]
    },
    formattedTotalTime() {
      return this.report.summary ? formatTime(this.report.summary.totalTime) : '0秒'
    },
    formattedAvgTimePerRead() {
      return this.report.summary ? formatTime(this.report.summary.avgTimePerRead) : '0秒'
    },
    maxReads() {
      if (!this.report.topArticlesByReads || this.report.topArticlesByReads.length === 0) return 1
      return Math.max(...this.report.topArticlesByReads.map(a => a.readCount))
    },
    maxAvgTime() {
      if (!this.report.topArticlesByTime || this.report.topArticlesByTime.length === 0) return 1
      return Math.max(...this.report.topArticlesByTime.map(a => a.avgTime))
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
    getArticleTitle(article) {
      const path = article.path
      
      const page = this.$site.pages.find(p => {
        const normalizedPath = p.path.replace(/\/$/, '')
        const normalizedArticlePath = path.replace(/\/$/, '')
        return normalizedPath === normalizedArticlePath || 
               p.regularPath === path ||
               p.regularPath.replace(/\/$/, '') === normalizedArticlePath
      })
      
      if (page && page.title && !this.isNumericTitle(page.title)) {
        return page.title
      }
      
      const normalizedPath = path.replace(/\/$/, '').replace(/^\//, '')
      const segments = normalizedPath.split('/')
      
      for (let i = segments.length - 1; i >= 0; i--) {
        const segment = segments[i]
        if (!this.isNumericTitle(segment) && segment.length > 0) {
          return this.decodeSegment(segment)
        }
      }
      
      if (page && page.title) {
        return page.title
      }
      
      return path
    },
    isNumericTitle(title) {
      if (!title) return true
      const trimmed = title.trim()
      if (/^\d+$/.test(trimmed)) return true
      if (/^\d+\./.test(trimmed)) return true
      if (/^pages\//.test(trimmed)) return true
      if (/^[a-f0-9]+$/i.test(trimmed) && trimmed.length >= 6) return true
      return false
    },
    decodeSegment(segment) {
      try {
        return decodeURIComponent(segment)
      } catch (e) {
        return segment
      }
    },
    getRankIcon(index) {
      const icons = ['icon-jinpai', 'icon-yinpai', 'icon-tongpai']
      return icons[index] || ''
    },
    getReadPercent(value, max) {
      if (max === 0) return 0
      return Math.min((value / max) * 100, 100)
    },
    getTimePercent(value, max) {
      if (max === 0) return 0
      return Math.min((value / max) * 100, 100)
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
@require '../styles/palette.styl'

.reading-report-page
  .page
    padding-bottom 2rem
    display block
    @media (max-width $MQMobile)
      padding-top $navbarHeight
    @media (min-width $MQMobile)
      padding-top ($navbarHeight + 1.5rem)

.theme-vdoing-wrapper
  --card-bg var(--mainBg)
  --card-shadow 0 4px 20px rgba(0, 0, 0, 0.08)
  --border-color var(--borderColor)
  --text-color var(--textColor)
  --text-light var(--textLightenColor)

.reading-report
  max-width 1200px
  margin 0 auto
  padding 0 1rem

.report-header
  display flex
  justify-content space-between
  align-items center
  margin-bottom 2rem
  padding-bottom 1.5rem
  border-bottom 2px solid $accentColor

.report-title
  font-size 1.8rem
  color var(--text-color)
  margin 0
  display flex
  align-items center
  gap 0.8rem

  i
    font-size 1.6rem
    color $accentColor

.report-actions
  display flex
  gap 1rem

.btn
  padding 0.75rem 1.25rem
  border none
  border-radius 8px
  cursor pointer
  font-size 0.95rem
  font-weight 500
  transition all 0.3s ease
  display flex
  align-items center
  gap 0.5rem

  &:hover
    transform translateY(-2px)
    box-shadow 0 4px 12px rgba(0, 0, 0, 0.15)

  &.btn-refresh
    background linear-gradient(135deg, $accentColor 0%, lighten($accentColor, 15%) 100%)
    color #fff

  &.btn-clear
    background linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%)
    color #fff

.report-summary
  display grid
  grid-template-columns repeat(auto-fit, minmax(240px, 1fr))
  gap 1.5rem
  margin-bottom 2.5rem

.summary-card
  display flex
  align-items center
  padding 1.5rem
  background var(--card-bg)
  border-radius 12px
  box-shadow var(--card-shadow)
  transition all 0.3s ease
  border 1px solid var(--border-color)

  &:hover
    transform translateY(-4px)
    box-shadow 0 8px 30px rgba(0, 0, 0, 0.12)

.summary-icon
  width 56px
  height 56px
  border-radius 12px
  display flex
  align-items center
  justify-content center
  margin-right 1.25rem
  flex-shrink 0

  i
    font-size 1.75rem
    color #fff

.summary-content
  flex 1

.summary-value
  font-size 2rem
  font-weight 700
  color var(--text-color)
  line-height 1.2
  margin-bottom 0.25rem

.summary-label
  font-size 0.95rem
  color var(--text-light)
  font-weight 500

.report-content
  .section
    margin-bottom 2.5rem
    background var(--card-bg)
    border-radius 12px
    box-shadow var(--card-shadow)
    overflow hidden
    border 1px solid var(--border-color)

.section-header
  padding 1.5rem 1.5rem 0
  border-bottom 1px solid var(--border-color)
  margin-bottom 0

.section-title
  font-size 1.25rem
  color var(--text-color)
  margin 0 0 1rem 0
  display flex
  align-items center
  gap 0.75rem
  font-weight 600

  i
    font-size 1.3rem
    color $accentColor

.section-subtitle
  font-size 0.85rem
  color var(--text-light)
  font-weight 400
  margin-left 0.75rem
  background rgba($accentColor, 0.1)
  padding 0.25rem 0.75rem
  border-radius 20px

.article-list
  .article-item
    display flex
    align-items center
    padding 1.25rem 1.5rem
    border-bottom 1px solid var(--border-color)
    transition all 0.2s ease

    &:last-child
      border-bottom none

    &:hover
      background rgba($accentColor, 0.03)

    &.top-three
      background rgba($accentColor, 0.02)

.article-rank
  width 36px
  height 36px
  border-radius 8px
  display flex
  align-items center
  justify-content center
  font-weight 700
  color #666
  margin-right 1.25rem
  flex-shrink 0
  background #f0f0f0
  font-size 0.95rem

  &.rank-1
    background linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)
    color #8b6914

  &.rank-2
    background linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%)
    color #555

  &.rank-3
    background linear-gradient(135deg, #cd7f32 0%, #daa520 100%)
    color #fff

  .rank-icon
    i
      font-size 1.2rem

.article-main
  flex 1
  min-width 0

.article-title
  font-size 1.05rem
  color var(--text-color)
  text-decoration none
  font-weight 600
  display block
  margin-bottom 0.75rem
  transition color 0.2s ease
  overflow hidden
  text-overflow ellipsis
  white-space nowrap

  &:hover
    color $accentColor

.article-stats
  display flex
  flex-wrap wrap
  gap 1rem

.stat-item
  display flex
  align-items center
  gap 0.4rem
  font-size 0.85rem
  color var(--text-light)

  i
    font-size 0.95rem
    color $accentColor

.stat-number
  font-weight 600
  color var(--text-color)

  &.highlight
    color $accentColor
    font-size 1rem

.stat-text
  color var(--text-light)

.article-trend
  width 120px
  margin-left 1.5rem
  flex-shrink 0

.trend-bar
  height 6px
  background rgba($accentColor, 0.1)
  border-radius 3px
  overflow hidden

.trend-fill
  height 100%
  background linear-gradient(90deg, $accentColor 0%, lighten($accentColor, 20%) 100%)
  border-radius 3px
  transition width 0.5s ease

  &.trend-fill-time
    background linear-gradient(90deg, #43e97b 0%, #38f9d7 100%)

.table-wrapper
  overflow-x auto
  padding 0 1.5rem 1.5rem

.data-table
  width 100%
  border-collapse collapse
  min-width 800px

  th, td
    padding 1rem
    text-align left
    border-bottom 1px solid var(--border-color)

  th
    background rgba($accentColor, 0.05)
    font-weight 600
    color var(--text-color)
    font-size 0.9rem
    position sticky
    top 0
    z-index 1

  td
    font-size 0.9rem
    color var(--text-color)
    vertical-align middle

  tr:last-child td
    border-bottom none

  tr:hover td
    background rgba($accentColor, 0.02)

  .col-title
    min-width 250px

  .col-num
    min-width 100px
    text-align center

  .col-date
    min-width 140px

.table-link
  color var(--text-color)
  text-decoration none
  display flex
  align-items center
  gap 0.5rem
  transition color 0.2s ease

  &:hover
    color $accentColor

  i
    font-size 1rem
    color $accentColor

.badge
  display inline-block
  padding 0.25rem 0.75rem
  border-radius 20px
  font-size 0.85rem
  font-weight 600

  &.read-badge
    background linear-gradient(135deg, rgba($accentColor, 0.1) 0%, rgba($accentColor, 0.05) 100%)
    color $accentColor
    border 1px solid rgba($accentColor, 0.2)

.empty-state
  text-align center
  padding 4rem 2rem

.empty-icon
  margin-bottom 1.5rem

  i
    font-size 5rem
    color rgba($accentColor, 0.2)

.empty-title
  font-size 1.4rem
  color var(--text-color)
  margin 0 0 0.75rem 0
  font-weight 600

.empty-desc
  font-size 1rem
  color var(--text-light)
  margin 0 0 2rem 0

.empty-tips
  text-align left
  max-width 500px
  margin 0 auto
  padding 1.5rem
  background rgba($accentColor, 0.03)
  border-radius 12px
  border 1px solid rgba($accentColor, 0.1)

  p
    margin 0 0 0.75rem 0
    font-weight 600
    color var(--text-color)
    display flex
    align-items center
    gap 0.5rem

    i
      color $accentColor

  ul
    margin 0
    padding-left 1.5rem
    color var(--text-light)

    li
      margin-bottom 0.5rem
      font-size 0.95rem

      &:last-child
        margin-bottom 0

@media (max-width 768px)
  .reading-report
    padding 0 0.5rem

  .report-header
    flex-direction column
    align-items flex-start
    gap 1rem

  .report-title
    font-size 1.5rem

  .report-actions
    width 100%
    justify-content stretch

    .btn
      flex 1
      justify-content center

  .report-summary
    grid-template-columns 1fr
    gap 1rem

  .article-item
    flex-wrap wrap
    padding 1rem

  .article-trend
    width 100%
    margin 1rem 0 0 0
    order 3

  .article-main
    width calc(100% - 56px)

  .article-stats
    gap 0.75rem

  .stat-item
    font-size 0.8rem

  .section-title
    font-size 1.1rem
    flex-wrap wrap

    .section-subtitle
      margin-left 0
      margin-top 0.5rem
      width 100%

  .empty-state
    padding 2rem 1rem

  .empty-icon
    i
      font-size 3.5rem
</style>
