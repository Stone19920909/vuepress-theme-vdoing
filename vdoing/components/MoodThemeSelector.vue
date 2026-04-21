<template>
  <div class="mood-theme-selector">
    <div class="mood-header">
      <span class="mood-title">心情主题</span>
    </div>
    <div class="mood-list">
      <div
        v-for="mood in moodList"
        :key="mood.key"
        class="mood-item"
        :class="{ active: currentMood === mood.key }"
        :style="{ '--mood-color': mood.color, '--mood-bg': mood.bgColor }"
        @click="selectMood(mood.key)"
      >
        <div class="mood-preview" :style="{ backgroundColor: mood.bgColor }"></div>
        <span class="mood-name">{{ mood.name }}</span>
        <span class="mood-emoji">{{ mood.emoji }}</span>
      </div>
    </div>
    <div class="custom-bg-section">
      <div class="section-header">
        <span class="section-title">自定义背景</span>
      </div>
      <div class="custom-bg-content">
        <label class="upload-btn">
          <span class="iconfont icon-tupian"></span>
          <span>上传背景图</span>
          <input type="file" accept="image/*" @change="handleFileUpload" ref="fileInput" />
        </label>
        <div class="bg-preview-wrapper" v-if="customBgImg">
          <div class="bg-preview" :style="{ backgroundImage: `url(${customBgImg})` }"></div>
          <div class="bg-actions">
            <span class="use-bg-btn" @click="useCustomBg">使用此背景</span>
            <span class="clear-bg-btn" @click="clearCustomBg">清除</span>
          </div>
        </div>
      </div>
      <div class="bg-opacity-control" v-if="isCustomBgActive">
        <span class="opacity-label">透明度: {{ Math.round(opacity * 100) }}%</span>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.1" 
          v-model="opacity" 
          class="opacity-slider"
        />
      </div>
      <div class="reset-bg-btn" v-if="isCustomBgActive" @click="resetToDefaultBg">
        恢复默认背景
      </div>
    </div>
  </div>
</template>

<script>
import storage from 'good-storage'

const STORAGE_KEYS = {
  MOOD: 'mood-theme',
  CUSTOM_BG: 'custom-bg-image',
  BG_OPACITY: 'bg-opacity',
  USE_CUSTOM_BG: 'use-custom-bg'
}

export default {
  name: 'MoodThemeSelector',
  data() {
    return {
      currentMood: '',
      customBgImg: '',
      opacity: 0.5,
      isCustomBgActive: false,
      moodList: [
        { key: 'default', name: '默认', emoji: '🌙', color: '#11A8CD', bgColor: '#f4f4f4' },
        { key: 'happy', name: '快乐', emoji: '😊', color: '#FF9800', bgColor: '#FFF8E1' },
        { key: 'calm', name: '平静', emoji: '🍃', color: '#4CAF50', bgColor: '#E8F5E9' },
        { key: 'romantic', name: '浪漫', emoji: '💕', color: '#E91E63', bgColor: '#FCE4EC' },
        { key: 'excited', name: '兴奋', emoji: '🔥', color: '#FF5722', bgColor: '#FFF3E0' },
        { key: 'melancholy', name: '忧郁', emoji: '🌧️', color: '#2196F3', bgColor: '#E3F2FD' }
      ]
    }
  },
  mounted() {
    this.loadFromStorage()
  },
  methods: {
    loadFromStorage() {
      const savedMood = storage.get(STORAGE_KEYS.MOOD)
      const savedBgImg = storage.get(STORAGE_KEYS.CUSTOM_BG)
      const savedOpacity = storage.get(STORAGE_KEYS.BG_OPACITY)
      const useCustomBg = storage.get(STORAGE_KEYS.USE_CUSTOM_BG)

      if (savedMood) {
        this.currentMood = savedMood
      }
      if (savedBgImg) {
        this.customBgImg = savedBgImg
      }
      if (savedOpacity !== undefined) {
        this.opacity = savedOpacity
      }
      if (useCustomBg) {
        this.isCustomBgActive = true
      }
    },
    selectMood(key) {
      this.currentMood = key
      storage.set(STORAGE_KEYS.MOOD, key)
      this.$emit('mood-change', key)
    },
    handleFileUpload(event) {
      const file = event.target.files[0]
      if (!file) return

      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件')
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        this.customBgImg = e.target.result
        storage.set(STORAGE_KEYS.CUSTOM_BG, this.customBgImg)
      }
      reader.readAsDataURL(file)
      
      this.$refs.fileInput.value = ''
    },
    useCustomBg() {
      if (!this.customBgImg) return
      this.isCustomBgActive = true
      storage.set(STORAGE_KEYS.USE_CUSTOM_BG, true)
      this.emitBgChange()
    },
    clearCustomBg() {
      this.customBgImg = ''
      this.isCustomBgActive = false
      storage.remove(STORAGE_KEYS.CUSTOM_BG)
      storage.set(STORAGE_KEYS.USE_CUSTOM_BG, false)
      this.emitBgChange()
    },
    resetToDefaultBg() {
      this.isCustomBgActive = false
      storage.set(STORAGE_KEYS.USE_CUSTOM_BG, false)
      this.emitBgChange()
    },
    emitBgChange() {
      this.$emit('bg-change', {
        bgImg: this.isCustomBgActive ? this.customBgImg : null,
        opacity: this.opacity
      })
    }
  },
  watch: {
    opacity(newVal) {
      storage.set(STORAGE_KEYS.BG_OPACITY, newVal)
      if (this.isCustomBgActive) {
        this.emitBgChange()
      }
    }
  }
}
</script>

<style lang='stylus' scoped>
.mood-theme-selector
  background var(--mainBg)
  border-radius 6px
  padding 12px
  font-size 14px

.mood-header
  margin-bottom 10px
  padding-bottom 8px
  border-bottom 1px solid var(--borderColor)

.mood-title
  font-weight 500
  color var(--textColor)

.mood-list
  display grid
  grid-template-columns repeat(3, 1fr)
  gap 8px
  margin-bottom 12px

.mood-item
  display flex
  flex-direction column
  align-items center
  padding 10px 6px
  border-radius 6px
  cursor pointer
  transition all 0.2s
  border 1px solid transparent
  position relative

  &:hover
    background rgba(17, 168, 205, 0.1)
    border-color var(--borderColor)

  &.active
    background rgba(17, 168, 205, 0.15)
    border-color $accentColor

.mood-preview
  width 32px
  height 32px
  border-radius 50%
  margin-bottom 6px
  box-shadow 0 2px 4px rgba(0, 0, 0, 0.1)
  border 2px solid var(--borderColor)

.mood-name
  font-size 12px
  color var(--textColor)
  margin-bottom 2px

.mood-emoji
  font-size 16px

.custom-bg-section
  border-top 1px solid var(--borderColor)
  padding-top 10px

.section-header
  margin-bottom 10px

.section-title
  font-weight 500
  color var(--textColor)

.custom-bg-content
  margin-bottom 10px

.upload-btn
  display flex
  align-items center
  justify-content center
  gap 6px
  padding 10px
  background rgba(17, 168, 205, 0.1)
  border 1px dashed var(--borderColor)
  border-radius 6px
  cursor pointer
  transition all 0.2s
  font-size 13px
  color var(--textColor)

  &:hover
    background rgba(17, 168, 205, 0.15)
    border-color $accentColor

  input
    display none

.bg-preview-wrapper
  margin-top 10px
  display flex
  gap 10px
  align-items center

.bg-preview
  width 60px
  height 40px
  border-radius 4px
  background-size cover
  background-position center
  border 1px solid var(--borderColor)

.bg-actions
  display flex
  flex-direction column
  gap 6px
  font-size 12px

.use-bg-btn
  padding 4px 10px
  background rgba(17, 168, 205, 0.1)
  border-radius 4px
  cursor pointer
  color $accentColor
  transition all 0.2s

  &:hover
    background rgba(17, 168, 205, 0.2)

.clear-bg-btn
  padding 4px 10px
  background rgba(0, 0, 0, 0.05)
  border-radius 4px
  cursor pointer
  color var(--textColor)
  opacity 0.7
  transition all 0.2s

  &:hover
    opacity 1

.bg-opacity-control
  margin-top 10px
  padding 10px
  background rgba(0, 0, 0, 0.03)
  border-radius 4px

.opacity-label
  display block
  font-size 12px
  color var(--textColor)
  margin-bottom 8px

.opacity-slider
  width 100%
  cursor pointer

.reset-bg-btn
  margin-top 10px
  padding 8px
  text-align center
  background rgba(0, 0, 0, 0.05)
  border-radius 4px
  cursor pointer
  font-size 12px
  color var(--textColor)
  opacity 0.7
  transition all 0.2s

  &:hover
    opacity 1
    background rgba(0, 0, 0, 0.08)
</style>