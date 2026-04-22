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
      <div class="upload-section">
        <label class="upload-btn">
          <span class="iconfont icon-wenjianjia"></span>
          <span>上传新背景</span>
          <input type="file" accept="image/*" @change="handleFileUpload" ref="fileInput" multiple />
        </label>
      </div>
      <div class="bg-gallery-section" v-if="bgGallery.length > 0">
        <div class="gallery-header">
          <span class="gallery-title">我的背景图 ({{ bgGallery.length }})</span>
        </div>
        <div class="bg-gallery">
          <div
            v-for="(bg, index) in bgGallery"
            :key="index"
            class="bg-gallery-item"
            :class="{ active: activeBgIndex === index }"
            @click="selectBg(index)"
          >
            <div class="bg-thumbnail" :style="{ backgroundImage: `url(${bg})` }"></div>
            <div class="bg-overlay" v-if="activeBgIndex === index">
              <span class="using-tag">使用中</span>
            </div>
            <div class="bg-delete-btn" @click.stop="deleteBg(index)">
              <span class="delete-icon">×</span>
            </div>
          </div>
        </div>
      </div>
      <div class="bg-controls-section" v-if="isCustomBgActive">
        <div class="opacity-control">
          <span class="control-label">透明度</span>
          <div class="slider-wrapper">
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05" 
              v-model="opacity" 
              class="opacity-slider"
            />
            <span class="opacity-value">{{ Math.round(opacity * 100) }}%</span>
          </div>
        </div>
        <div class="action-buttons">
          <span class="reset-btn" @click="resetToDefaultBg">
            恢复默认背景
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import storage from 'good-storage'

const STORAGE_KEYS = {
  MOOD: 'mood-theme',
  BG_GALLERY: 'bg-gallery',
  ACTIVE_BG_INDEX: 'active-bg-index',
  BG_OPACITY: 'bg-opacity',
  USE_CUSTOM_BG: 'use-custom-bg'
}

export default {
  name: 'MoodThemeSelector',
  data() {
    return {
      currentMood: '',
      bgGallery: [],
      activeBgIndex: -1,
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
      const savedGallery = storage.get(STORAGE_KEYS.BG_GALLERY)
      const savedActiveIndex = storage.get(STORAGE_KEYS.ACTIVE_BG_INDEX)
      const savedOpacity = storage.get(STORAGE_KEYS.BG_OPACITY)
      const useCustomBg = storage.get(STORAGE_KEYS.USE_CUSTOM_BG)

      if (savedMood) {
        this.currentMood = savedMood
      }
      if (savedGallery && Array.isArray(savedGallery)) {
        this.bgGallery = savedGallery
      }
      if (savedActiveIndex !== undefined) {
        this.activeBgIndex = savedActiveIndex
      }
      if (savedOpacity !== undefined) {
        this.opacity = savedOpacity
      }
      if (useCustomBg && this.activeBgIndex >= 0 && this.activeBgIndex < this.bgGallery.length) {
        this.isCustomBgActive = true
      }
    },
    selectMood(key) {
      this.currentMood = key
      storage.set(STORAGE_KEYS.MOOD, key)
      this.$emit('mood-change', key)
    },
    handleFileUpload(event) {
      const files = event.target.files
      if (!files || files.length === 0) return

      const processFiles = Array.from(files).filter(file => file.type.startsWith('image/'))
      
      if (processFiles.length === 0) {
        alert('请选择图片文件')
        return
      }

      let loadedCount = 0
      const newImages = []

      processFiles.forEach((file, index) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          newImages[index] = e.target.result
          loadedCount++
          
          if (loadedCount === processFiles.length) {
            this.bgGallery = [...this.bgGallery, ...newImages.filter(img => img)]
            storage.set(STORAGE_KEYS.BG_GALLERY, this.bgGallery)
            
            if (!this.isCustomBgActive || this.activeBgIndex === -1) {
              this.activeBgIndex = this.bgGallery.length - processFiles.length
              this.useSelectedBg()
            }
          }
        }
        reader.readAsDataURL(file)
      })
      
      this.$refs.fileInput.value = ''
    },
    selectBg(index) {
      if (index < 0 || index >= this.bgGallery.length) return
      this.activeBgIndex = index
      this.useSelectedBg()
    },
    useSelectedBg() {
      if (this.activeBgIndex < 0 || this.activeBgIndex >= this.bgGallery.length) return
      
      this.isCustomBgActive = true
      storage.set(STORAGE_KEYS.ACTIVE_BG_INDEX, this.activeBgIndex)
      storage.set(STORAGE_KEYS.USE_CUSTOM_BG, true)
      this.emitBgChange()
    },
    deleteBg(index) {
      if (index < 0 || index >= this.bgGallery.length) return
      
      this.bgGallery.splice(index, 1)
      storage.set(STORAGE_KEYS.BG_GALLERY, this.bgGallery)
      
      if (this.activeBgIndex === index) {
        if (this.bgGallery.length > 0) {
          this.activeBgIndex = Math.min(index, this.bgGallery.length - 1)
          storage.set(STORAGE_KEYS.ACTIVE_BG_INDEX, this.activeBgIndex)
          this.emitBgChange()
        } else {
          this.resetToDefaultBg()
        }
      } else if (this.activeBgIndex > index) {
        this.activeBgIndex--
        storage.set(STORAGE_KEYS.ACTIVE_BG_INDEX, this.activeBgIndex)
      }
    },
    resetToDefaultBg() {
      this.isCustomBgActive = false
      this.activeBgIndex = -1
      storage.set(STORAGE_KEYS.USE_CUSTOM_BG, false)
      storage.set(STORAGE_KEYS.ACTIVE_BG_INDEX, -1)
      this.emitBgChange()
    },
    emitBgChange() {
      const bgImg = this.isCustomBgActive && this.activeBgIndex >= 0 && this.activeBgIndex < this.bgGallery.length
        ? this.bgGallery[this.activeBgIndex]
        : null
      
      this.$emit('bg-change', {
        bgImg: bgImg,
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
  max-height 480px
  overflow-y auto

  &::-webkit-scrollbar
    width 4px

  &::-webkit-scrollbar-track
    background transparent

  &::-webkit-scrollbar-thumb
    background rgba(0,0,0,0.2)
    border-radius 2px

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

.upload-section
  margin-bottom 12px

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

.bg-gallery-section
  margin-bottom 12px

.gallery-header
  margin-bottom 8px

.gallery-title
  font-size 12px
  color var(--textColor)
  opacity 0.8

.bg-gallery
  display grid
  grid-template-columns repeat(4, 1fr)
  gap 8px

.bg-gallery-item
  position relative
  width 100%
  aspect-ratio 16/10
  border-radius 4px
  overflow hidden
  cursor pointer
  border 2px solid transparent
  transition all 0.2s

  &:hover
    border-color var(--borderColor)

  &.active
    border-color $accentColor
    box-shadow 0 0 0 1px $accentColor

.bg-thumbnail
  width 100%
  height 100%
  background-size cover
  background-position center

.bg-overlay
  position absolute
  top 0
  left 0
  right 0
  bottom 0
  background rgba(0, 0, 0, 0.5)
  display flex
  align-items center
  justify-content center

.using-tag
  font-size 10px
  color #fff
  background $accentColor
  padding 2px 6px
  border-radius 3px
  font-weight 500

.bg-delete-btn
  position absolute
  top 2px
  right 2px
  width 18px
  height 18px
  background rgba(0, 0, 0, 0.6)
  border-radius 50%
  display flex
  align-items center
  justify-content center
  cursor pointer
  opacity 0
  transition all 0.2s

  &:hover
    background rgba(255, 68, 68, 0.9)

.bg-gallery-item:hover .bg-delete-btn
  opacity 1

.delete-icon
  font-size 14px
  color #fff
  line-height 1
  margin-top -1px

.bg-controls-section
  padding 10px
  background rgba(0, 0, 0, 0.03)
  border-radius 4px

.opacity-control
  margin-bottom 10px

.control-label
  display block
  font-size 12px
  color var(--textColor)
  margin-bottom 6px

.slider-wrapper
  display flex
  align-items center
  gap 10px

.opacity-slider
  flex 1
  height 6px
  -webkit-appearance none
  background var(--borderColor)
  border-radius 3px
  outline none
  cursor pointer

  &::-webkit-slider-thumb
    -webkit-appearance none
    width 16px
    height 16px
    background $accentColor
    border-radius 50%
    cursor pointer
    transition transform 0.1s

    &:hover
      transform scale(1.1)

.opacity-value
  min-width 36px
  text-align right
  font-size 12px
  color var(--textColor)
  font-weight 500

.action-buttons
  display flex
  justify-content center

.reset-btn
  padding 6px 16px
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