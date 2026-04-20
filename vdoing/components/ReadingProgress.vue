<template>
  <div class="reading-progress-wrapper">
    <div class="reading-progress-bar" :style="progressStyle">
      <div
        class="reading-progress-indicator"
        :style="{ width: `${progress}%` }"
      ></div>
    </div>
    <div v-if="showReadingTime && readingTime > 0" class="reading-time">
      <span class="iconfont icon-riqi" title="阅读时间"></span>
      <span>{{ readingTimeText }}</span>
    </div>
  </div>
</template>

<script>
import storage from 'good-storage'

const AVERAGE_READING_SPEED_CN = 300
const AVERAGE_READING_SPEED_EN = 200
const STORAGE_KEY_PREFIX = 'reading_progress_'

export default {
  name: 'ReadingProgress',
  data() {
    return {
      progress: 0,
      readingTime: 0,
      wordCount: 0,
      isRestoring: false,
      restoreTimer: null,
      initTimer: null
    }
  },
  computed: {
    progressStyle() {
      return {
        height: '3px'
      }
    },
    readingTimeText() {
      if (this.readingTime < 1) {
        return '少于 1 分钟'
      }
      if (this.readingTime < 60) {
        return `约 ${this.readingTime} 分钟`
      }
      const hours = Math.floor(this.readingTime / 60)
      const minutes = this.readingTime % 60
      if (minutes === 0) {
        return `约 ${hours} 小时`
      }
      return `约 ${hours} 小时 ${minutes} 分钟`
    },
    showReadingTime() {
      const frontmatter = this.$frontmatter || {}
      const pageFrontmatter = (this.$page && this.$page.frontmatter) || {}
      const isHome = frontmatter.home || pageFrontmatter.home
      return !isHome
    },
    storageKey() {
      const path = this.$route.path
      return STORAGE_KEY_PREFIX + path
    }
  },
  watch: {
    '$route.path'() {
      this.progress = 0
      this.readingTime = 0
      this.wordCount = 0
      if (this.restoreTimer) {
        clearTimeout(this.restoreTimer)
      }
      if (this.initTimer) {
        clearTimeout(this.initTimer)
      }
      this.$nextTick(() => {
        this.delayedInit()
      })
    }
  },
  created() {
  },
  mounted() {
    this.delayedInit()
    window.addEventListener('scroll', this.handleScroll, { passive: true })
    window.addEventListener('resize', this.handleScroll, { passive: true })
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this.handleScroll)
    window.removeEventListener('resize', this.handleScroll)
    if (this.restoreTimer) {
      clearTimeout(this.restoreTimer)
    }
    if (this.initTimer) {
      clearTimeout(this.initTimer)
    }
    this.saveProgress()
  },
  methods: {
    delayedInit() {
      this.initTimer = setTimeout(() => {
        this.calculateReadingTime()
      }, 100)
      this.initTimer = setTimeout(() => {
        this.calculateReadingTime()
        this.restoreProgressWithDelay()
      }, 500)
      this.initTimer = setTimeout(() => {
        this.calculateReadingTime()
        if (this.readingTime === 0) {
          this.calculateReadingTime()
        }
      }, 1000)
    },
    handleScroll() {
      if (this.isRestoring) return

      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight

      if (docHeight > 0) {
        this.progress = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
      } else {
        this.progress = 0
      }

      this.saveProgress()
    },
    saveProgress() {
      if (this.progress > 0 && this.progress < 100) {
        storage.set(this.storageKey, {
          progress: this.progress,
          scrollTop: window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0,
          timestamp: Date.now()
        })
      } else if (this.progress >= 100) {
        storage.remove(this.storageKey)
      }
    },
    restoreProgressWithDelay() {
      const saved = storage.get(this.storageKey)
      if (saved && saved.progress > 0 && saved.progress < 100 && saved.scrollTop > 0) {
        const now = Date.now()
        const expireTime = 7 * 24 * 60 * 60 * 1000
        if (now - saved.timestamp < expireTime) {
          this.progress = saved.progress
          this.isRestoring = true
          
          if (window.location.hash) {
            history.replaceState(null, '', window.location.pathname + window.location.search)
          }
          
          this.restoreTimer = setTimeout(() => {
            window.scrollTo(0, saved.scrollTop)
            setTimeout(() => {
              this.isRestoring = false
            }, 300)
          }, 200)
        } else {
          storage.remove(this.storageKey)
        }
      } else {
        this.progress = 0
      }
    },
    calculateReadingTime() {
      let pageContent = ''

      const contentElements = document.querySelectorAll('.theme-vdoing-content')
      if (contentElements.length > 0) {
        for (let i = 0; i < contentElements.length; i++) {
          const el = contentElements[i]
          const text = el.innerText || el.textContent || ''
          if (text.length > pageContent.length) {
            pageContent = text
          }
        }
      }

      if (!pageContent) {
        const mainEl = document.querySelector('.page .theme-vdoing-wrapper')
        if (mainEl) {
          pageContent = mainEl.innerText || mainEl.textContent || ''
        }
      }

      if (!pageContent) {
        pageContent = this.$page._content || this.$page.content || ''
      }

      this.wordCount = this.countWords(pageContent)

      const hasChinese = /[\u4e00-\u9fa5]/.test(pageContent)
      const readingSpeed = hasChinese ? AVERAGE_READING_SPEED_CN : AVERAGE_READING_SPEED_EN

      if (this.wordCount > 0) {
        this.readingTime = Math.ceil(this.wordCount / readingSpeed)
      }
    },
    countWords(text) {
      if (!text) return 0

      const chineseChars = text.match(/[\u4e00-\u9fa5]/g) || []
      const chineseCount = chineseChars.length

      const englishText = text.replace(/[\u4e00-\u9fa5]/g, ' ')
      const englishWords = englishText.match(/[a-zA-Z]+/g) || []
      const englishCount = englishWords.length

      return chineseCount + englishCount
    }
  }
}
</script>

<style lang='stylus' scoped>
.reading-progress-wrapper
  position fixed
  top 0
  left 0
  right 0
  z-index 9999
  pointer-events none

.reading-progress-bar
  position relative
  width 100%
  overflow hidden

.reading-progress-indicator
  height 100%
  background-color $accentColor
  transition width 0.1s ease-out
  box-shadow 0 0 10px rgba($accentColor, 0.5)

.reading-time
  position absolute
  top 4px
  right 20px
  display flex
  align-items center
  font-size 0.75rem
  color $accentColor
  background var(--mainBg)
  padding 2px 8px
  border-radius 3px
  opacity 0.8
  pointer-events auto
  &:hover
    opacity 1
  .icon-riqi
    margin-right 4px
    &:before
      font-size 0.85rem
</style>
