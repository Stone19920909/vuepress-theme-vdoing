<template>
  <div class="custom-page author-page">
    <MainLayout>
      <template #mainLeft>
        <div class="author-section">
          <div class="author-card card-box">
            <div class="author-avatar">
              <img :src="blogger.avatar" alt="头像" />
            </div>
            <div class="author-info">
              <h2 class="author-name">{{ blogger.name }}</h2>
              <p class="author-slogan" v-if="blogger.slogan">{{ blogger.slogan }}</p>
              <p class="author-bio" v-if="blogger.bio">{{ blogger.bio }}</p>
            </div>
          </div>

          <div class="social-links card-box" v-if="social && social.icons && social.icons.length">
            <h3 class="section-title">社交链接</h3>
            <div class="links-grid">
              <a
                v-for="(item, index) in social.icons"
                :key="index"
                :href="item.link"
                :title="item.title"
                :class="['iconfont', item.iconClass, 'social-icon']"
                target="_blank"
              >
                <span class="social-name">{{ item.title }}</span>
              </a>
            </div>
          </div>

          <div class="statistics card-box">
            <h3 class="section-title">统计数据</h3>
            <div class="stats-grid">
              <div class="stat-item">
                <span class="stat-value">{{ postCount }}</span>
                <span class="stat-label">文章</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ categoryCount }}</span>
                <span class="stat-label">分类</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ tagCount }}</span>
                <span class="stat-label">标签</span>
              </div>
            </div>
          </div>

          <div class="portfolio card-box">
            <h3 class="section-title">最新作品</h3>
            <div class="portfolio-list">
              <div
                class="portfolio-item"
                v-for="(item, index) in portfolioPosts"
                :key="index"
              >
                <router-link :to="item.path" class="portfolio-link">
                  <div class="portfolio-title">{{ item.title }}</div>
                  <div class="portfolio-meta">
                    <span class="portfolio-date" v-if="item.frontmatter.date">
                      {{ item.frontmatter.date.split(' ')[0] }}
                    </span>
                    <span class="portfolio-category" v-if="item.frontmatter.categories && item.frontmatter.categories.length">
                      {{ item.frontmatter.categories[0] }}
                    </span>
                  </div>
                </router-link>
              </div>
            </div>
            <router-link v-if="postCount > 10" :to="archivesLink" class="view-more">
              查看更多文章 →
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

export default {
  data() {
    return {
      portfolioCount: 10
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

  .author-card
    padding 2rem
    display flex
    align-items center
    gap 2rem
    @media (max-width $MQMobile)
      flex-direction column
      text-align center
      padding 1.5rem

  .author-avatar
    width 150px
    height 150px
    border-radius 50%
    overflow hidden
    box-shadow 0 4px 12px rgba(0,0,0,0.15)
    transition transform 0.3s ease
    &:hover
      transform scale(1.05)
    img
      width 100%
      height 100%
      object-fit cover

  .author-info
    flex 1
    @media (max-width $MQMobile)
      text-align center

  .author-name
    font-size 1.8rem
    margin 0 0 0.5rem 0
    color var(--textColor)
    border none

  .author-slogan
    font-size 1.1rem
    color $accentColor
    margin 0 0 0.5rem 0

  .author-bio
    font-size 0.95rem
    color var(--textColor)
    opacity 0.8
    margin 0.5rem 0 0 0
    line-height 1.6

  .section-title
    font-size 1.2rem
    margin 0 0 1rem 0
    color var(--textColor)
    font-weight 600
    border none
    padding 0

  .social-links
    padding 1.5rem

  .links-grid
    display flex
    flex-wrap wrap
    gap 0.8rem

  .social-icon
    display flex
    align-items center
    gap 0.5rem
    padding 0.6rem 1rem
    background var(--customBlockBg)
    border-radius 6px
    text-decoration none
    color var(--textColor)
    transition all 0.3s ease
    font-size 1.1rem
    &:hover
      background $accentColor
      color #fff
      transform translateY(-2px)
      box-shadow 0 4px 8px rgba(17, 168, 205, 0.3)

  .social-name
    font-size 0.9rem
    font-weight 500

  .statistics
    padding 1.5rem

  .stats-grid
    display grid
    grid-template-columns repeat(3, 1fr)
    gap 1.5rem
    @media (max-width $MQMobile)
      grid-template-columns repeat(2, 1fr)
      gap 1rem

  .stat-item
    text-align center
    padding 1rem
    background var(--customBlockBg)
    border-radius 8px
    display flex
    flex-direction column
    align-items center

  .stat-value
    font-size 2rem
    font-weight 700
    color $accentColor
    line-height 1

  .stat-label
    font-size 0.9rem
    color var(--textColor)
    opacity 0.7
    margin-top 0.3rem

  .portfolio
    padding 1.5rem

  .portfolio-list
    display flex
    flex-direction column
    gap 0.5rem

  .portfolio-item
    border-radius 6px
    transition all 0.3s ease
    &:hover
      background var(--customBlockBg)

  .portfolio-link
    display flex
    justify-content space-between
    align-items center
    padding 0.8rem 1rem
    color var(--textColor)
    text-decoration none
    &:hover
      color $accentColor

  .portfolio-title
    flex 1
    font-size 0.95rem
    overflow hidden
    text-overflow ellipsis
    white-space nowrap
    margin-right 1rem

  .portfolio-meta
    display flex
    gap 1rem
    font-size 0.85rem
    color var(--textColor)
    opacity 0.6
    flex-shrink 0

  .view-more
    display inline-block
    margin-top 1rem
    padding 0.5rem 1rem
    color $accentColor
    text-decoration none
    font-size 0.9rem
    border-radius 4px
    transition all 0.3s ease
    &:hover
      background var(--customBlockBg)
</style>
