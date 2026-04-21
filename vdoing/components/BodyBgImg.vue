<template>
  <div
    class="body-bg"
    :style="`background: url(${currentBgImg}) center center / cover no-repeat;opacity:${currentOpacity}`"
    v-if="currentBgImg"
  ></div>
</template>

<script>
import { type } from '../util'
export default {
  props: {
    customBgImg: {
      type: String,
      default: null
    },
    customOpacity: {
      type: Number,
      default: 0.5
    }
  },
  data() {
    return {
      defaultBgImg: '',
      defaultOpacity: 0.5,
      timer: null
    }
  },
  computed: {
    currentBgImg() {
      if (this.customBgImg) {
        return this.customBgImg
      }
      return this.defaultBgImg
    },
    currentOpacity() {
      if (this.customBgImg) {
        return this.customOpacity
      }
      return this.defaultOpacity
    }
  },
  mounted() {
    this.initDefaultBg()
  },
  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  },
  methods: {
    initDefaultBg() {
      let { bodyBgImg, bodyBgImgOpacity, bodyBgImgInterval = 15 } = this.$themeConfig

      if (type(bodyBgImg) === 'string') {
        this.defaultBgImg = bodyBgImg
      } else if (type(bodyBgImg) === 'array') {
        let count = 0
        this.defaultBgImg = bodyBgImg[count]
        
        if (this.timer) {
          clearInterval(this.timer)
        }
        
        this.timer = setInterval(() => {
          if (++count >= bodyBgImg.length) {
            count = 0
          }
          this.defaultBgImg = bodyBgImg[count]

          if (bodyBgImg[count + 1]) {
            const img = new Image()
            img.src = bodyBgImg[count + 1]
          }
        }, bodyBgImgInterval * 1000)
      }

      if (bodyBgImgOpacity !== undefined) {
        this.defaultOpacity = bodyBgImgOpacity
      }
    }
  }
}
</script>

<style lang='stylus'>
.body-bg
  position fixed
  left 0
  top 0
  z-index -999999
  height 100vh
  width 100vw
  transition background 0.5s
</style>
