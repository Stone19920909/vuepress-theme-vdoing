<template>
  <div class="custom-page author-page">
    <MainLayout>
      <template #mainLeft>
        <div class="author-section">
          <div class="author-hero card-box">
            <div class="hero-background"></div>
            <div class="hero-content">
              <div class="author-avatar-wrapper">
                <div class="author-avatar">
                  <img :src="blogger.avatar" alt="头像" />
                </div>
                <div class="avatar-status"></div>
              </div>
              <div class="author-info-main">
                <div class="author-name-row">
                  <h1 class="author-name">{{ blogger.name }}</h1>
                  <span class="author-badge" v-if="blogger.startTime">
                    博客 {{ blogAge }} 年
                  </span>
                </div>
                <p class="author-slogan" v-if="blogger.slogan">
                  <span class="slogan-icon">✨</span>
                  {{ blogger.slogan }}
                </p>
                <p class="author-bio" v-if="blogger.bio">{{ blogger.bio }}</p>
                <div class="author-meta" v-if="hasMetaInfo">
                  <span class="meta-item" v-if="blogger.location">
                    <span class="iconfont icon-dizhi"></span>
                    {{ blogger.location }}
                  </span>
                  <span class="meta-item" v-if="blogger.company">
                    <span class="iconfont icon-gongsi"></span>
                    {{ blogger.company }}
                  </span>
                  <span class="meta-item" v-if="blogger.email">
                    <span class="iconfont icon-youjian"></span>
                    <a :href="'mailto:' + blogger.email" class="email-link">{{ blogger.email }}</a>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="edit-hint card-box" v-if="showEditHint">
            <div class="hint-icon">💡</div>
            <div class="hint-content">
              <p class="hint-title">如何修改作者信息？</p>
              <p class="hint-desc">
                作者信息通过配置文件 <code>docs/.vuepress/config.ts</code> 中的
                <code>themeConfig.blogger</code> 字段进行配置。
              </p>
              <div class="hint-config">
                <pre><code>blogger: {
  avatar: '头像地址',
  name: '作者名称',
  slogan: '标语',
  bio: '个人简介',
  location: '所在地',
  company: '公司/职业',
  email: '邮箱',
  skills: ['技能1', '技能2'],
  // ...更多配置
}</code></pre>
              </div>
            </div>
          </div>

          <div class="skills-section card-box" v-if="blogger.skills && blogger.skills.length">
            <h3 class="section-title">
              <span class="title-icon">🛠️</span>
              技能标签
            </h3>
            <div class="skills-container">
              <div
                class="skill-tag"
                v-for="(skill, index) in blogger.skills"
                :key="index"
                :style="getSkillColor(index)"
              >
                {{ skill }}
              </div>
            </div>
          </div>

          <div class="statistics-section card-box">
            <h3 class="section-title">
              <span class="title-icon">📊</span>
              统计数据
            </h3>
            <div class="stats-overview">
              <div class="stat-card">
                <div class="stat-icon articles">📝</div>
                <div class="stat-info">
                  <span class="stat-number">{{ postCount }}</span>
                  <span class="stat-label">文章总数</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon categories">📁</div>
                <div class="stat-info">
                  <span class="stat-number">{{ categoryCount }}</span>
                  <span class="stat-label">分类数量</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon tags">🏷️</div>
                <div class="stat-info">
                  <span class="stat-number">{{ tagCount }}</span>
                  <span class="stat-label">标签数量</span>
                </div>
              </div>
            </div>
          </div>

          <div class="charts-section card-box">
            <h3 class="section-title">
              <span class="title-icon">📈</span>
              数据图表
            </h3>
            <div class="charts-grid">
              <div class="chart-container">
                <h4 class="chart-title">分类分布</h4>
                <div ref="categoryChart" class="chart"></div>
              </div>
              <div class="chart-container">
                <h4 class="chart-title">标签热度 Top 10</h4>
                <div ref="tagChart" class="chart"></div>
              </div>
            </div>
            <div class="chart-container timeline-container" v-if="hasTimelineData">
              <h4 class="chart-title">文章发布时间线</h4>
              <div ref="timelineChart" class="chart timeline-chart"></div>
            </div>
          </div>

          <div class="social-section card-box" v-if="social && social.icons && social.icons.length">
            <h3 class="section-title">
              <span class="title-icon">🔗</span>
              社交链接
            </h3>
            <div class="social-grid">
              <a
                v-for="(item, index) in social.icons"
                :key="index"
                :href="item.link"
                :title="item.title"
                :class="['social-card', 'iconfont', item.iconClass]"
                target="_blank"
              >
                <span class="social-name">{{ item.title }}</span>
              </a>
            </div>
          </div>

          <div class="portfolio-section card-box">
            <h3 class="section-title">
              <span class="title-icon">📚</span>
              最新作品
            </h3>
            <div class="portfolio-list">
              <div
                class="portfolio-item"
                v-for="(item, index) in portfolioPosts"
                :key="index"
              >
                <router-link :to="item.path" class="portfolio-link">
                  <div class="portfolio-number">{{ String(index + 1).padStart(2, '0') }}</div>
                  <div class="portfolio-content">
                    <div class="portfolio-title">{{ item.title }}</div>
                    <div class="portfolio-meta">
                      <span class="meta-tag date" v-if="item.frontmatter.date">
                        <span class="iconfont icon-riqi"></span>
                        {{ item.frontmatter.date.split(' ')[0] }}
                      </span>
                      <span
                        class="meta-tag category"
                        v-if="item.frontmatter.categories && item.frontmatter.categories.length"
                      >
                        <span class="iconfont icon-wenjian"></span>
                        {{ item.frontmatter.categories[0] }}
                      </span>
                      <span
                        class="meta-tag"
                        v-if="item.frontmatter.tags && item.frontmatter.tags.length"
                      >
                        <span class="iconfont icon-biaoqian"></span>
                        {{ item.frontmatter.tags[0] }}
                      </span>
                    </div>
                  </div>
                  <span class="portfolio-arrow iconfont icon-jiantou-you"></span>
                </router-link>
              </div>
            </div>
            <router-link v-if="postCount > portfolioCount" :to="archivesLink" class="view-more-btn">
              查看全部 {{ postCount }} 篇文章 →
            </router-link>
          </div>
        </div>
      </template>
      <template #mainRight>
        <CategoriesBar
          v-if="$themeConfig.category !== false && $categoriesAndTags.categories.length"
          :categoriesData="$categoriesAndTags.categories"
          :length="10"
        />
        <TagsBar
          v-if="$themeConfig.tag !== false && $categoriesAndTags.tags.length"
          :tagsData="$categoriesAndTags.tags"
          :length="30"
        />
      </template>
    </MainLayout>
  </div>
</template>

<script>
import MainLayout from '@theme/components/MainLayout'
import CategoriesBar from '@theme/components/CategoriesBar'
import TagsBar from '@theme/components/TagsBar'
import * as echarts from 'echarts'

const SKILL_COLORS = [
  { bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', shadow: 'rgba(102, 126, 234, 0.4)' },
  { bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', shadow: 'rgba(245, 87, 108, 0.4)' },
  { bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', shadow: 'rgba(79, 172, 254, 0.4)' },
  { bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', shadow: 'rgba(67, 233, 123, 0.4)' },
  { bg: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', shadow: 'rgba(250, 112, 154, 0.4)' },
  { bg: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)', shadow: 'rgba(161, 140, 209, 0.4)' },
  { bg: 'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)', shadow: 'rgba(213, 126, 235, 0.4)' },
  { bg: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)', shadow: 'rgba(142, 197, 252, 0.4)' },
]

export default {
  data() {
    return {
      portfolioCount: 8,
      showEditHint: false,
      categoryChart: null,
      tagChart: null,
      timelineChart: null
    }
  },
  components: { MainLayout, CategoriesBar, TagsBar },
  computed: {
    blogger() {
      return this.$themeConfig.blogger || {}
    },
    social() {
      return this.$themeConfig.social
    },
    postCount() {
      return this.$sortPosts.length
    },
    categoryCount() {
      return this.$categoriesAndTags.categories.length
    },
    tagCount() {
      return this.$categoriesAndTags.tags.length
    },
    portfolioPosts() {
      return this.$sortPosts.slice(0, this.portfolioCount)
    },
    archivesLink() {
      return this.$themeConfig.updateBar && this.$themeConfig.updateBar.moreArticle
        ? this.$themeConfig.updateBar.moreArticle
        : '/archives/'
    },
    hasMetaInfo() {
      return this.blogger.location || this.blogger.company || this.blogger.email
    },
    blogAge() {
      if (!this.blogger.startTime) return ''
      const startYear = parseInt(this.blogger.startTime)
      const currentYear = new Date().getFullYear()
      return currentYear - startYear
    },
    hasTimelineData() {
      return this.getTimelineData().length > 0
    },
    categoriesData() {
      return this.$categoriesAndTags.categories
    },
    tagsData() {
      return this.$categoriesAndTags.tags.slice().sort((a, b) => b.length - a.length).slice(0, 10)
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initCharts()
      window.addEventListener('resize', this.handleResize)
    })
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.categoryChart) {
      this.categoryChart.dispose()
    }
    if (this.tagChart) {
      this.tagChart.dispose()
    }
    if (this.timelineChart) {
      this.timelineChart.dispose()
    }
  },
  methods: {
    getSkillColor(index) {
      const color = SKILL_COLORS[index % SKILL_COLORS.length]
      return {
        background: color.bg,
        boxShadow: `0 4px 15px ${color.shadow}`
      }
    },
    getTimelineData() {
      const posts = this.$sortPosts
      const monthData = {}
      posts.forEach(post => {
        if (post.frontmatter.date) {
          const dateStr = post.frontmatter.date.split(' ')[0]
          const yearMonth = dateStr.substring(0, 7)
          monthData[yearMonth] = (monthData[yearMonth] || 0) + 1
        }
      })
      const sortedMonths = Object.keys(monthData).sort().slice(-12)
      return sortedMonths.map(month => ({
        name: month,
        value: monthData[month]
      }))
    },
    initCharts() {
      this.initCategoryChart()
      this.initTagChart()
      this.initTimelineChart()
    },
    initCategoryChart() {
      if (!this.$refs.categoryChart || this.categoriesData.length === 0) return
      
      this.categoryChart = echarts.init(this.$refs.categoryChart)
      
      const colors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#a18cd1', '#fccb90', '#8ec5fc']
      const data = this.categoriesData.slice(0, 8).map((item, index) => ({
        name: item.key,
        value: item.length,
        itemStyle: { color: colors[index % colors.length] }
      }))
      
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          type: 'scroll',
          orient: 'vertical',
          right: 10,
          top: 'center',
          textStyle: {
            color: 'var(--textColor)',
            fontSize: 12
          }
        },
        series: [
          {
            name: '文章分类',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['35%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: 'var(--mainBg)',
              borderWidth: 2
            },
            label: {
              show: false
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 14,
                fontWeight: 'bold',
                color: 'var(--textColor)'
              }
            },
            data: data
          }
        ]
      }
      
      this.categoryChart.setOption(option)
    },
    initTagChart() {
      if (!this.$refs.tagChart || this.tagsData.length === 0) return
      
      this.tagChart = echarts.init(this.$refs.tagChart)
      
      const colors = ['#4facfe', '#667eea', '#43e97b', '#fa709a', '#f093fb', '#a18cd1', '#fccb90', '#8ec5fc', '#ff6b6b', '#4ecdc4']
      const data = this.tagsData.map((item, index) => ({
        name: item.key,
        value: item.length,
        itemStyle: { 
          color: colors[index % colors.length],
          borderRadius: [4, 4, 0, 0]
        }
      }))
      
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          formatter: '{b}: {c} 篇文章'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '10%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: data.map(d => d.name),
          axisLabel: {
            color: 'var(--textColor)',
            rotate: 30,
            fontSize: 11
          },
          axisLine: {
            lineStyle: {
              color: 'var(--borderColor)'
            }
          }
        },
        yAxis: {
          type: 'value',
          name: '文章数',
          nameTextStyle: {
            color: 'var(--textColor)'
          },
          axisLabel: {
            color: 'var(--textColor)'
          },
          axisLine: {
            lineStyle: {
              color: 'var(--borderColor)'
            }
          },
          splitLine: {
            lineStyle: {
              color: 'var(--borderColor)',
              type: 'dashed'
            }
          }
        },
        series: [
          {
            type: 'bar',
            barWidth: '60%',
            data: data,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.3)'
              }
            },
            label: {
              show: true,
              position: 'top',
              color: 'var(--textColor)',
              fontSize: 11
            }
          }
        ]
      }
      
      this.tagChart.setOption(option)
    },
    initTimelineChart() {
      if (!this.$refs.timelineChart) return
      
      const timelineData = this.getTimelineData()
      if (timelineData.length === 0) return
      
      this.timelineChart = echarts.init(this.$refs.timelineChart)
      
      const option = {
        tooltip: {
          trigger: 'axis',
          formatter: '{b}<br/>发布文章: {c} 篇',
          axisPointer: {
            type: 'cross',
            label: {
              backgroundColor: '#667eea'
            }
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '10%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: timelineData.map(d => d.name),
          axisLabel: {
            color: 'var(--textColor)',
            fontSize: 11
          },
          axisLine: {
            lineStyle: {
              color: 'var(--borderColor)'
            }
          }
        },
        yAxis: {
          type: 'value',
          name: '文章数',
          nameTextStyle: {
            color: 'var(--textColor)'
          },
          axisLabel: {
            color: 'var(--textColor)'
          },
          axisLine: {
            lineStyle: {
              color: 'var(--borderColor)'
            }
          },
          splitLine: {
            lineStyle: {
              color: 'var(--borderColor)',
              type: 'dashed'
            }
          }
        },
        series: [
          {
            name: '发布文章',
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            sampling: 'lttb',
            itemStyle: {
              color: '#667eea'
            },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: 'rgba(102, 126, 234, 0.5)' },
                  { offset: 1, color: 'rgba(102, 126, 234, 0.05)' }
                ]
              }
            },
            data: timelineData.map(d => d.value),
            markPoint: {
              data: [
                { type: 'max', name: '最大值' },
                { type: 'min', name: '最小值' }
              ]
            },
            markLine: {
              data: [
                { type: 'average', name: '平均值' }
              ]
            }
          }
        ]
      }
      
      this.timelineChart.setOption(option)
    },
    handleResize() {
      if (this.categoryChart) {
        this.categoryChart.resize()
      }
      if (this.tagChart) {
        this.tagChart.resize()
      }
      if (this.timelineChart) {
        this.timelineChart.resize()
      }
    }
  }
}
</script>

<style lang='stylus'>
.author-page
  .author-section
    display flex
    flex-direction column
    gap 1rem

  .author-hero
    padding 0
    overflow hidden
    position relative
    min-height 200px

  .hero-background
    position absolute
    top 0
    left 0
    right 0
    height 120px
    background linear-gradient(135deg, #667eea 0%, #764ba2 100%)
    opacity 0.9

  .hero-content
    position relative
    z-index 1
    padding 1.5rem
    display flex
    align-items flex-end
    gap 1.5rem
    @media (max-width $MQMobile)
      flex-direction column
      align-items center
      text-align center
      padding-top 3rem

  .author-avatar-wrapper
    position relative
    margin-top 40px
    @media (max-width $MQMobile)
      margin-top 20px

  .author-avatar
    width 140px
    height 140px
    border-radius 50%
    border 4px solid var(--mainBg)
    overflow hidden
    box-shadow 0 8px 25px rgba(0,0,0,0.2)
    transition transform 0.3s ease
    &:hover
      transform scale(1.05)
    img
      width 100%
      height 100%
      object-fit cover

  .avatar-status
    position absolute
    bottom 8px
    right 8px
    width 20px
    height 20px
    background #43e97b
    border 3px solid var(--mainBg)
    border-radius 50%

  .author-info-main
    flex 1
    padding-bottom 1rem

  .author-name-row
    display flex
    align-items center
    gap 1rem
    flex-wrap wrap
    @media (max-width $MQMobile)
      justify-content center

  .author-name
    font-size 2rem
    margin 0
    color #fff
    font-weight 700
    text-shadow 0 2px 4px rgba(0,0,0,0.2)
    border none
    @media (max-width $MQMobile)
      color var(--textColor)
      text-shadow none

  .author-badge
    padding 0.3rem 0.8rem
    background rgba(255,255,255,0.2)
    backdrop-filter blur(10px)
    border-radius 20px
    color #fff
    font-size 0.85rem
    font-weight 600
    @media (max-width $MQMobile)
      background $accentColor
      color #fff

  .author-slogan
    font-size 1.1rem
    color rgba(255,255,255,0.9)
    margin 0.5rem 0
    @media (max-width $MQMobile)
      color $accentColor

  .slogan-icon
    margin-right 0.3rem

  .author-bio
    font-size 0.95rem
    color rgba(255,255,255,0.8)
    margin 0.5rem 0 0 0
    line-height 1.6
    @media (max-width $MQMobile)
      color var(--textColor)
      opacity 0.8

  .author-meta
    display flex
    flex-wrap wrap
    gap 1rem
    margin-top 1rem
    @media (max-width $MQMobile)
      justify-content center

  .meta-item
    display flex
    align-items center
    gap 0.4rem
    font-size 0.85rem
    color rgba(255,255,255,0.85)
    .iconfont
      font-size 1rem
    @media (max-width $MQMobile)
      color var(--textColor)
      opacity 0.8

  .email-link
    color inherit
    text-decoration none
    &:hover
      text-decoration underline

  .edit-hint
    padding 1.2rem 1.5rem
    display flex
    gap 1rem
    background linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)
    border 1px dashed rgba(102, 126, 234, 0.3)

  .hint-icon
    font-size 2rem

  .hint-title
    font-size 1rem
    font-weight 600
    color var(--textColor)
    margin 0 0 0.5rem 0

  .hint-desc
    font-size 0.9rem
    color var(--textColor)
    opacity 0.8
    margin 0 0 0.8rem 0
    line-height 1.5

  .hint-config
    pre
      margin 0
      padding 0.8rem 1rem
      background var(--codeBg)
      border-radius 6px
      overflow-x auto
      code
        font-size 0.8rem
        color var(--codeColor)
        line-height 1.5

  .section-title
    font-size 1.15rem
    margin 0 0 1rem 0
    color var(--textColor)
    font-weight 600
    border none
    padding 0
    display flex
    align-items center
    gap 0.5rem

  .title-icon
    font-size 1.3rem

  .skills-section
    padding 1.5rem

  .skills-container
    display flex
    flex-wrap wrap
    gap 0.6rem

  .skill-tag
    padding 0.5rem 1rem
    color #fff
    border-radius 20px
    font-size 0.85rem
    font-weight 500
    transition transform 0.2s ease, box-shadow 0.2s ease
    cursor default
    &:hover
      transform translateY(-2px)

  .statistics-section
    padding 1.5rem

  .stats-overview
    display grid
    grid-template-columns repeat(3, 1fr)
    gap 1rem
    @media (max-width $MQMobile)
      grid-template-columns repeat(2, 1fr)

  .stat-card
    display flex
    align-items center
    gap 1rem
    padding 1rem
    background var(--customBlockBg)
    border-radius 10px
    transition all 0.3s ease
    &:hover
      transform translateY(-2px)
      box-shadow 0 4px 15px rgba(0,0,0,0.1)

  .stat-icon
    width 48px
    height 48px
    border-radius 10px
    display flex
    align-items center
    justify-content center
    font-size 1.5rem
    &.articles
      background linear-gradient(135deg, #667eea 0%, #764ba2 100%)
    &.categories
      background linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)
    &.tags
      background linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)

  .stat-info
    display flex
    flex-direction column

  .stat-number
    font-size 1.8rem
    font-weight 700
    color var(--textColor)
    line-height 1

  .stat-label
    font-size 0.85rem
    color var(--textColor)
    opacity 0.7
    margin-top 0.2rem

  .charts-section
    padding 1.5rem

  .charts-grid
    display grid
    grid-template-columns repeat(2, 1fr)
    gap 1.5rem
    @media (max-width $MQMobile)
      grid-template-columns 1fr

  .chart-container
    .timeline-container
      grid-column 1 / -1

  .chart-title
    font-size 1rem
    margin 0 0 0.8rem 0
    color var(--textColor)
    font-weight 600
    padding-left 0.5rem
    border-left 3px solid $accentColor

  .chart
    height 250px
    width 100%

  .timeline-chart
    height 280px

  .social-section
    padding 1.5rem

  .social-grid
    display grid
    grid-template-columns repeat(auto-fill, minmax(120px, 1fr))
    gap 0.8rem

  .social-card
    display flex
    flex-direction column
    align-items center
    justify-content center
    gap 0.5rem
    padding 1rem
    background var(--customBlockBg)
    border-radius 10px
    text-decoration none
    color var(--textColor)
    transition all 0.3s ease
    font-size 1.5rem
    &:hover
      background $accentColor
      color #fff
      transform translateY(-3px)
      box-shadow 0 8px 20px rgba(17, 168, 205, 0.3)

  .social-name
    font-size 0.85rem
    font-weight 500

  .portfolio-section
    padding 1.5rem

  .portfolio-list
    display flex
    flex-direction column
    gap 0.3rem

  .portfolio-item
    border-radius 8px
    transition all 0.3s ease
    &:hover
      background var(--customBlockBg)

  .portfolio-link
    display flex
    align-items center
    padding 0.8rem 1rem
    color var(--textColor)
    text-decoration none
    gap 1rem
    &:hover
      color $accentColor

  .portfolio-number
    font-size 1.2rem
    font-weight 700
    color $accentColor
    opacity 0.5
    min-width 2rem
    text-align center

  .portfolio-content
    flex 1
    min-width 0

  .portfolio-title
    font-size 0.95rem
    overflow hidden
    text-overflow ellipsis
    white-space nowrap
    margin-bottom 0.3rem
    font-weight 500

  .portfolio-meta
    display flex
    gap 0.8rem
    font-size 0.8rem
    color var(--textColor)
    opacity 0.6
    flex-wrap wrap

  .meta-tag
    display flex
    align-items center
    gap 0.3rem
    .iconfont
      font-size 0.85rem

  .portfolio-arrow
    opacity 0
    transition opacity 0.3s ease
    color $accentColor
  .portfolio-link:hover .portfolio-arrow
    opacity 1

  .view-more-btn
    display inline-block
    margin-top 1.2rem
    padding 0.6rem 1.5rem
    background linear-gradient(135deg, #667eea 0%, #764ba2 100%)
    color #fff
    text-decoration none
    font-size 0.9rem
    font-weight 500
    border-radius 25px
    transition all 0.3s ease
    box-shadow 0 4px 15px rgba(102, 126, 234, 0.4)
    &:hover
      transform translateY(-2px)
      box-shadow 0 6px 20px rgba(102, 126, 234, 0.5)
</style>
