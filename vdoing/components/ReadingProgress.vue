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
      wordCount: 0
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
      return this.$frontmatter.article !== false && !this.$frontmatter.home
    },
    storageKey() {
      return STORAGE_KEY_PREFIX + this.$route.path
    }
  },
  watch: {
    '$route.path'() {
      this.restoreProgress()
      this.calculateReadingTime()
    }
  },
  created() {
    this.calculateReadingTime()
  },
  mounted() {
    this.restoreProgress()
    this.handleScroll()
    window.addEventListener('scroll', this.handleScroll, { passive: true })
    window.addEventListener('resize', this.handleScroll, { passive: true })
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this.handleScroll)
    window.removeEventListener('resize', this.handleScroll)
    this.saveProgress()
  },
  methods: {
    handleScroll() {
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
    restoreProgress() {
      const saved = storage.get(this.storageKey)
      if (saved && saved.progress > 0 && saved.progress < 100) {
        const now = Date.now()
        const expireTime = 7 * 24 * 60 * 60 * 1000
        if (now - saved.timestamp < expireTime) {
          this.progress = saved.progress
        } else {
          storage.remove(this.storageKey)
        }
      } else {
        this.progress = 0
      }
    },
    calculateReadingTime() {
      const pageContent = this.$page._content || this.$page.content || ''
      this.wordCount = this.countWords(pageContent)

      const hasChinese = /[\u4e00-\u9fa5]/.test(pageContent)
      const readingSpeed = hasChinese ? AVERAGE_READING_SPEED_CN : AVERAGE_READING_SPEED_EN

      this.readingTime = Math.ceil(this.wordCount / readingSpeed)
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
