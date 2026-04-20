<template>
  <div class="custom-page statistics-page">
    <div class="theme-vdoing-wrapper">
      <h1 class="page-title">
        <img
          :src="currentBadge"
          class="title-badge"
          v-if="$themeConfig.titleBadge === false ? false : true"
        />
        <span class="title-text">{{ $page.title }}</span>
      </h1>

      <div class="stats-overview">
        <div class="overview-card">
          <div class="overview-icon overview-icon-views">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </div>
          <div class="overview-content">
            <div class="overview-value">{{ formattedSummary.totalViews }}</div>
            <div class="overview-label">总访问量</div>
          </div>
          <div class="overview-trend up">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              <polyline points="17 6 23 6 23 12"/>
            </svg>
            <span>+12.5%</span>
          </div>
        </div>

        <div class="overview-card">
          <div class="overview-icon overview-icon-articles">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <div class="overview-content">
            <div class="overview-value">{{ summary.totalArticles }}</div>
            <div class="overview-label">文章总数</div>
          </div>
          <div class="overview-trend neutral">
            <span>静态数据</span>
          </div>
        </div>

        <div class="overview-card">
          <div class="overview-icon overview-icon-today">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <div class="overview-content">
            <div class="overview-value">{{ summary.todayVisits }}</div>
            <div class="overview-label">今日访问</div>
          </div>
          <div class="overview-trend up">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              <polyline points="17 6 23 6 23 12"/>
            </svg>
            <span>+8.3%</span>
          </div>
        </div>
      </div>

      <div class="time-filter-section">
        <div class="filter-label">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <span>时间范围</span>
        </div>
        <div class="filter-buttons">
          <button
            v-for="range in timeRanges"
            :key="range.value"
            :class="['filter-btn', { active: selectedRange === range.value }]"
            @click="selectRange(range.value)"
          >
            {{ range.label }}
          </button>
        </div>
      </div>

      <div class="main-chart-section">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="20" x2="18" y2="10"/>
                <line x1="12" y1="20" x2="12" y2="4"/>
                <line x1="6" y1="20" x2="6" y2="14"/>
              </svg>
            </div>
            <div>
              <h2 class="section-title">每日访问量趋势</h2>
              <p class="section-subtitle">展示所选时间范围内的每日访问数据变化</p>
            </div>
          </div>
        </div>
        <div class="chart-container" style="height: 350px;">
          <canvas ref="visitsChart"></canvas>
        </div>
      </div>

      <div class="bottom-grid">
        <div class="grid-card popular-card">
          <div class="card-header">
            <div class="card-icon hot">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2c.5 1.5 2 3 2 5a2 2 0 0 1-2 2 2 2 0 0 0-2 2c0 1.5 1.5 3 2 5"/>
                <path d="M12 2c-.5 1.5-2 3-2 5a2 2 0 0 0 2 2 2 2 0 0 1 2 2c0 1.5-1.5 3-2 5"/>
              </svg>
            </div>
            <div>
              <h3 class="card-title">热门文章 TOP5</h3>
              <p class="card-subtitle">按访问量排序的热门文章</p>
            </div>
          </div>
          <div class="article-list">
            <div
              v-for="(article, index) in popularArticles"
              :key="index"
              class="article-item"
            >
              <div class="article-rank" :class="'rank-' + (index + 1)">
                {{ index + 1 }}
              </div>
              <div class="article-main">
                <router-link :to="article.path" class="article-name">
                  {{ article.title }}
                </router-link>
                <div class="article-stats">
                  <span class="stat-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                    {{ formatNumber(article.views) }} 次访问
                  </span>
                </div>
              </div>
              <div class="article-arrow">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div class="grid-card source-card">
          <div class="card-header">
            <div class="card-icon source">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="2" y1="12" x2="22" y2="12"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
            </div>
            <div>
              <h3 class="card-title">访问来源分布</h3>
              <p class="card-subtitle">用户访问网站的来源渠道占比</p>
            </div>
          </div>
          <div class="source-content">
            <div class="pie-chart-wrapper" style="height: 200px;">
              <canvas ref="sourceChart"></canvas>
            </div>
            <div class="source-legend">
              <div class="legend-item">
                <span class="legend-color direct"></span>
                <div class="legend-info">
                  <span class="legend-name">直接访问</span>
                  <span class="legend-value">{{ trafficSources.direct }}%</span>
                </div>
              </div>
              <div class="legend-item">
                <span class="legend-color search-engine"></span>
                <div class="legend-info">
                  <span class="legend-name">搜索引擎</span>
                  <span class="legend-value">{{ trafficSources.searchEngine }}%</span>
                </div>
              </div>
              <div class="legend-item">
                <span class="legend-color external-link"></span>
                <div class="legend-info">
                  <span class="legend-name">外部链接</span>
                  <span class="legend-value">{{ trafficSources.externalLink }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import TitleBadgeMixin from '../mixins/titleBadge'
import Chart from 'chart.js'

export default {
  mixins: [TitleBadgeMixin],
  data() {
    return {
      timeRanges: [
        { label: '最近7天', value: 7 },
        { label: '最近30天', value: 30 },
        { label: '最近90天', value: 90 }
      ],
      selectedRange: 7,
      dailyVisits: [],
      popularArticles: [],
      trafficSources: {
        direct: 0,
        searchEngine: 0,
        externalLink: 0
      },
      summary: {
        totalViews: 0,
        totalArticles: 0,
        todayVisits: 0
      },
      visitsChartInstance: null,
      sourceChartInstance: null,
      isDataLoaded: false
    }
  },
  computed: {
    formattedSummary() {
      return {
        totalViews: this.formatNumber(this.summary.totalViews)
      }
    }
  },
  async created() {
    await this.loadStatisticsData()
  },
  mounted() {
    this.$nextTick(() => {
      if (this.isDataLoaded) {
        this.initCharts()
      }
    })
  },
  beforeDestroy() {
    if (this.visitsChartInstance) {
      this.visitsChartInstance.destroy()
    }
    if (this.sourceChartInstance) {
      this.sourceChartInstance.destroy()
    }
  },
  methods: {
    async loadStatisticsData() {
      try {
        const response = await fetch('/data/statistics.json')
        const data = await response.json()
        
        this.dailyVisits = data.dailyVisits || []
        this.popularArticles = data.popularArticles || []
        this.trafficSources = data.trafficSources || {
          direct: 0,
          searchEngine: 0,
          externalLink: 0
        }
        this.summary = data.summary || {
          totalViews: 0,
          totalArticles: 0,
          todayVisits: 0
        }
      } catch (error) {
        console.error('Failed to load statistics data:', error)
        this.useMockData()
      }
      
      this.isDataLoaded = true
      
      if (this.$refs.visitsChart && this.$refs.sourceChart) {
        this.$nextTick(() => {
          this.initCharts()
        })
      }
    },
    useMockData() {
      const now = new Date()
      const mockVisits = []
      
      for (let i = 0; i < 90; i++) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        mockVisits.push({
          date: this.formatDate(date),
          count: Math.floor(Math.random() * 2000) + 500
        })
      }
      
      this.dailyVisits = mockVisits.reverse()
      this.popularArticles = [
        { title: '示例文章1', path: '/', views: 56890 },
        { title: '示例文章2', path: '/', views: 45230 },
        { title: '示例文章3', path: '/', views: 38760 },
        { title: '示例文章4', path: '/', views: 32450 },
        { title: '示例文章5', path: '/', views: 28970 }
      ]
      this.trafficSources = {
        direct: 35,
        searchEngine: 45,
        externalLink: 20
      }
      this.summary = {
        totalViews: 125680,
        totalArticles: 86,
        todayVisits: 1256
      }
    },
    formatDate(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    formatNumber(num) {
      if (num >= 10000) {
        return (num / 10000).toFixed(1) + '万'
      }
      return num.toLocaleString()
    },
    selectRange(days) {
      this.selectedRange = days
      this.updateVisitsChart()
    },
    getFilteredVisits() {
      return this.dailyVisits.slice(-this.selectedRange)
    },
    initCharts() {
      this.initVisitsChart()
      this.initSourceChart()
    },
    initVisitsChart() {
      const ctx = this.$refs.visitsChart
      if (!ctx) return

      const filteredData = this.getFilteredVisits()
      const labels = filteredData.map(item => item.date.slice(5))
      const data = filteredData.map(item => item.count)

      if (this.visitsChartInstance) {
        this.visitsChartInstance.destroy()
      }

      this.visitsChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: '访问量',
            data: data,
            backgroundColor: 'rgba(17, 168, 205, 0.8)',
            borderColor: '#11a8cd',
            borderWidth: 0,
            hoverBackgroundColor: 'rgba(17, 168, 205, 1)',
            barPercentage: 0.6,
            categoryPercentage: 0.8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          legend: {
            display: false
          },
          tooltips: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleFontSize: 13,
            bodyFontSize: 13,
            padding: 12,
            cornerRadius: 6,
            displayColors: false,
            callbacks: {
              title: function(tooltipItems) {
                return tooltipItems[0].xLabel
              },
              label: function(tooltipItem) {
                return '访问量: ' + tooltipItem.yLabel.toLocaleString()
              }
            }
          },
          scales: {
            yAxes: [{
              ticks: {
                beginAtZero: true,
                fontColor: 'rgba(0, 0, 0, 0.45)',
                fontSize: 11,
                padding: 8,
                callback: function(value) {
                  return value >= 1000 ? (value / 1000) + 'k' : value
                }
              },
              gridLines: {
                color: 'rgba(0, 0, 0, 0.05)',
                drawBorder: false,
                zeroLineColor: 'rgba(0, 0, 0, 0.08)'
              }
            }],
            xAxes: [{
              ticks: {
                fontColor: 'rgba(0, 0, 0, 0.45)',
                fontSize: 11,
                padding: 8
              },
              gridLines: {
                display: false,
                drawBorder: false
              }
            }]
          },
          animation: {
            duration: 1000,
            easing: 'easeOutQuart'
          }
        }
      })
    },
    initSourceChart() {
      const ctx = this.$refs.sourceChart
      if (!ctx) return

      if (this.sourceChartInstance) {
        this.sourceChartInstance.destroy()
      }

      this.sourceChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['直接访问', '搜索引擎', '外部链接'],
          datasets: [{
            data: [
              this.trafficSources.direct,
              this.trafficSources.searchEngine,
              this.trafficSources.externalLink
            ],
            backgroundColor: [
              '#11a8cd',
              '#36a2eb',
              '#ffce56'
            ],
            borderWidth: 0,
            hoverBorderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutoutPercentage: 65,
          legend: {
            display: false
          },
          tooltips: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleFontSize: 13,
            bodyFontSize: 13,
            padding: 12,
            cornerRadius: 6,
            callbacks: {
              label: function(tooltipItem, data) {
                var label = data.labels[tooltipItem.index] || ''
                var value = data.datasets[tooltipItem.datasetIndex].data[tooltipItem.index]
                return label + ': ' + value + '%'
              }
            }
          },
          animation: {
            duration: 1000,
            easing: 'easeOutQuart',
            animateRotate: true,
            animateScale: true
          }
        }
      })
    },
    updateVisitsChart() {
      if (!this.visitsChartInstance) return

      const filteredData = this.getFilteredVisits()
      const labels = filteredData.map(item => item.date.slice(5))
      const data = filteredData.map(item => item.count)

      this.visitsChartInstance.data.labels = labels
      this.visitsChartInstance.data.datasets[0].data = data
      this.visitsChartInstance.update()
    }
  }
}
</script>

<style lang='stylus'>
@require '../styles/wrapper.styl'

.theme-style-line
  .statistics-page .theme-vdoing-wrapper
    box-shadow 0 0

.statistics-page
  .theme-vdoing-wrapper
    @extend $vdoing-wrapper
    position relative
    @media (min-width $contentWidth + 80)
      margin-top 1.5rem !important

  .page-title
    display flex
    align-items center
    margin-bottom 2rem
    font-size 1.8rem
    font-weight 600
    color var(--textColor)

    .title-badge
      width 32px
      height 32px
      margin-right 0.75rem

    .title-text
      background linear-gradient(135deg, #11a8cd 0%, #36a2eb 100%)
      -webkit-background-clip text
      -webkit-text-fill-color transparent
      background-clip text

  .stats-overview
    display grid
    grid-template-columns repeat(3, 1fr)
    gap 1.25rem
    margin-bottom 2rem

    .overview-card
      display flex
      align-items center
      padding 1.25rem 1.5rem
      background var(--customBlockBg)
      border-radius 12px
      border 1px solid var(--borderColor)
      position relative
      overflow hidden
      transition all 0.3s ease

      &:hover
        transform translateY(-3px)
        box-shadow 0 8px 24px rgba(0, 0, 0, 0.08)

      &::before
        content ''
        position absolute
        top 0
        left 0
        width 4px
        height 100%

      &:nth-child(1)::before
        background linear-gradient(180deg, #11a8cd 0%, #36a2eb 100%)

      &:nth-child(2)::before
        background linear-gradient(180deg, #51cf66 0%, #40c057 100%)

      &:nth-child(3)::before
        background linear-gradient(180deg, #ff6b6b 0%, #ff8787 100%)

    .overview-icon
      width 48px
      height 48px
      border-radius 10px
      display flex
      align-items center
      justify-content center
      margin-right 1rem

      svg
        width 24px
        height 24px
        color #fff

    .overview-icon-views
      background linear-gradient(135deg, #11a8cd 0%, #36a2eb 100%)
      box-shadow 0 4px 12px rgba(17, 168, 205, 0.3)

    .overview-icon-articles
      background linear-gradient(135deg, #51cf66 0%, #40c057 100%)
      box-shadow 0 4px 12px rgba(81, 207, 102, 0.3)

    .overview-icon-today
      background linear-gradient(135deg, #ff6b6b 0%, #ff8787 100%)
      box-shadow 0 4px 12px rgba(255, 107, 107, 0.3)

    .overview-content
      flex 1

    .overview-value
      font-size 1.75rem
      font-weight 700
      color var(--textColor)
      line-height 1.2
      margin-bottom 0.25rem

    .overview-label
      font-size 0.85rem
      color var(--textColor)
      opacity 0.6

    .overview-trend
      display flex
      align-items center
      gap 0.25rem
      font-size 0.75rem
      padding 0.35rem 0.6rem
      border-radius 20px

      svg
        width 12px
        height 12px

      &.up
        background rgba(81, 207, 102, 0.1)
        color #51cf66

      &.neutral
        background rgba(0, 0, 0, 0.05)
        color var(--textColor)
        opacity 0.6

  .time-filter-section
    display flex
    justify-content space-between
    align-items center
    margin-bottom 1.5rem
    padding 1rem 1.25rem
    background var(--customBlockBg)
    border-radius 10px
    border 1px solid var(--borderColor)

    .filter-label
      display flex
      align-items center
      gap 0.5rem
      font-size 0.95rem
      font-weight 500
      color var(--textColor)

      svg
        width 18px
        height 18px
        color $accentColor

    .filter-buttons
      display flex
      gap 0.5rem

    .filter-btn
      padding 0.5rem 1.25rem
      border 1px solid var(--borderColor)
      background var(--mainBg)
      color var(--textColor)
      border-radius 6px
      cursor pointer
      transition all 0.2s ease
      font-size 0.85rem
      font-weight 500

      &:hover
        border-color $accentColor
        color $accentColor
        background rgba(17, 168, 205, 0.05)

      &.active
        background linear-gradient(135deg, #11a8cd 0%, #36a2eb 100%)
        color #fff
        border-color transparent
        box-shadow 0 4px 12px rgba(17, 168, 205, 0.3)

  .main-chart-section
    background var(--customBlockBg)
    border-radius 12px
    border 1px solid var(--borderColor)
    margin-bottom 1.5rem
    padding 1.5rem

    .section-header
      display flex
      justify-content space-between
      align-items flex-start
      margin-bottom 1.25rem

    .section-title-group
      display flex
      align-items center
      gap 1rem

    .section-icon
      width 40px
      height 40px
      border-radius 10px
      background linear-gradient(135deg, rgba(17, 168, 205, 0.1) 0%, rgba(54, 162, 235, 0.1) 100%)
      display flex
      align-items center
      justify-content center

      svg
        width 22px
        height 22px
        color $accentColor

    .section-title
      margin 0
      font-size 1.1rem
      font-weight 600
      color var(--textColor)

    .section-subtitle
      margin 0.25rem 0 0 0
      font-size 0.8rem
      color var(--textColor)
      opacity 0.5

    .chart-container
      width 100%
      position relative

  .bottom-grid
    display grid
    grid-template-columns repeat(2, 1fr)
    gap 1.5rem

    @media (max-width 768px)
      grid-template-columns 1fr

    .grid-card
      background var(--customBlockBg)
      border-radius 12px
      border 1px solid var(--borderColor)
      padding 1.5rem
      display flex
      flex-direction column

    .card-header
      display flex
      align-items center
      gap 1rem
      margin-bottom 1.25rem

    .card-icon
      width 36px
      height 36px
      border-radius 9px
      display flex
      align-items center
      justify-content center

      svg
        width 18px
        height 18px
        color #fff

      &.hot
        background linear-gradient(135deg, #ff6b6b 0%, #ffa94d 100%)
        box-shadow 0 4px 12px rgba(255, 107, 107, 0.3)

      &.source
        background linear-gradient(135deg, #36a2eb 0%, #4dabf7 100%)
        box-shadow 0 4px 12px rgba(54, 162, 235, 0.3)

    .card-title
      margin 0
      font-size 1rem
      font-weight 600
      color var(--textColor)

    .card-subtitle
      margin 0.2rem 0 0 0
      font-size 0.78rem
      color var(--textColor)
      opacity 0.5

    .article-list
      display flex
      flex-direction column
      gap 0.75rem
      flex 1

    .article-item
      display flex
      align-items center
      padding 0.875rem 1rem
      background var(--mainBg)
      border-radius 8px
      transition all 0.2s ease
      cursor pointer

      &:hover
        background rgba(17, 168, 205, 0.05)
        transform translateX(4px)

    .article-rank
      width 26px
      height 26px
      min-width 26px
      display flex
      align-items center
      justify-content center
      border-radius 6px
      font-weight 700
      font-size 0.8rem
      margin-right 0.875rem
      color #fff

      &.rank-1
        background linear-gradient(135deg, #ff6b6b 0%, #ffa94d 100%)

      &.rank-2
        background linear-gradient(135deg, #ffa94d 0%, #ffd43b 100%)

      &.rank-3
        background linear-gradient(135deg, #51cf66 0%, #69db7c 100%)

      &.rank-4
        background linear-gradient(135deg, #339af0 0%, #4dabf7 100%)

      &.rank-5
        background linear-gradient(135deg, #845ef7 0%, #9775fa 100%)

    .article-main
      flex 1
      min-width 0

    .article-name
      color var(--textColor)
      font-size 0.9rem
      font-weight 500
      display block
      white-space nowrap
      overflow hidden
      text-overflow ellipsis
      transition color 0.2s ease
      text-decoration none

      &:hover
        color $accentColor

    .article-stats
      margin-top 0.35rem

    .stat-item
      display inline-flex
      align-items center
      gap 0.25rem
      font-size 0.75rem
      color var(--textColor)
      opacity 0.5

      svg
        width 12px
        height 12px

    .article-arrow
      color var(--textColor)
      opacity 0.2
      transition all 0.2s ease

      svg
        width 16px
        height 16px

    .article-item:hover .article-arrow
      opacity 0.7
      transform translateX(3px)

    .source-content
      display flex
      flex-direction column
      flex 1

    .pie-chart-wrapper
      width 100%
      position relative
      margin-bottom 1rem

    .source-legend
      display flex
      flex-direction column
      gap 0.75rem

    .legend-item
      display flex
      align-items center
      padding 0.75rem 1rem
      background var(--mainBg)
      border-radius 8px
      transition all 0.2s ease

      &:hover
        background rgba(0, 0, 0, 0.02)

    .legend-color
      width 14px
      height 14px
      min-width 14px
      border-radius 4px
      margin-right 0.875rem

      &.direct
        background #11a8cd

      &.search-engine
        background #36a2eb

      &.external-link
        background #ffce56

    .legend-info
      flex 1
      display flex
      justify-content space-between
      align-items center

    .legend-name
      font-size 0.875rem
      font-weight 500
      color var(--textColor)

    .legend-value
      font-size 0.95rem
      font-weight 700
      color var(--textColor)

  @media (max-width 768px)
    .stats-overview
      grid-template-columns 1fr

    .time-filter-section
      flex-direction column
      align-items flex-start
      gap 1rem

    .bottom-grid
      grid-template-columns 1fr

  @media (max-width 640px)
    .filter-buttons
      flex-wrap wrap

    .overview-card
      padding 1rem

    .overview-value
      font-size 1.5rem
</style>
