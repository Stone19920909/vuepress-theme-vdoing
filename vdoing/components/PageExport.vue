<template>
  <div class="page-export">
    <div class="export-buttons" v-if="showExport">
      <button
        class="export-btn pdf-btn iconfont icon-pdf"
        title="导出为 PDF"
        @click="exportPDF"
        v-if="showPDF"
      >
        <span class="btn-text">PDF</span>
      </button>
      <button
        class="export-btn epub-btn iconfont icon-epub"
        title="导出为 EPUB"
        @click="exportEPUB"
        v-if="showEPUB"
      >
        <span class="btn-text">EPUB</span>
      </button>
      <button
        class="export-btn md-btn iconfont icon-markdown"
        title="导出为 Markdown"
        @click="exportMarkdown"
        v-if="showMarkdown"
      >
        <span class="btn-text">MD</span>
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PageExport',
  props: {
    enablePDF: {
      type: Boolean,
      default: null
    },
    enableEPUB: {
      type: Boolean,
      default: null
    },
    enableMarkdown: {
      type: Boolean,
      default: null
    }
  },
  computed: {
    exportConfig() {
      const config = this.$themeConfig.export
      if (config === undefined) {
        return { pdf: true, epub: false, markdown: false }
      }
      if (config === false) {
        return { pdf: false, epub: false, markdown: false }
      }
      if (config === true) {
        return { pdf: true, epub: false, markdown: false }
      }
      return {
        pdf: config.pdf !== false,
        epub: config.epub === true,
        markdown: config.markdown === true
      }
    },
    showExport() {
      const { pdf, epub, markdown } = this.exportConfig
      const showAny = pdf || epub || markdown
      return showAny && !this.$frontmatter.home
    },
    showPDF() {
      return this.enablePDF !== null ? this.enablePDF : this.exportConfig.pdf
    },
    showEPUB() {
      return this.enableEPUB !== null ? this.enableEPUB : this.exportConfig.epub
    },
    showMarkdown() {
      return this.enableMarkdown !== null ? this.enableMarkdown : this.exportConfig.markdown
    }
  },
  methods: {
    exportPDF() {
      window.print()
    },
    exportEPUB() {
      alert('EPUB 导出功能开发中，敬请期待！\n\n提示：您可以先使用 PDF 导出功能。')
    },
    exportMarkdown() {
      const content = this.getMarkdownContent()
      const title = this.$page.title || 'document'
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${title}.md`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    },
    getMarkdownContent() {
      const frontmatter = this.$page.frontmatter || {}
      const title = this.$page.title || ''
      const date = frontmatter.date || ''
      const author = frontmatter.author || this.$themeConfig.author || ''
      
      let content = `---
title: ${title}
date: ${date}
author: ${typeof author === 'object' ? author.name : author}
---

# ${title}

`
      
      const contentElement = document.querySelector('.theme-vdoing-content')
      if (contentElement) {
        content += this.htmlToMarkdown(contentElement.innerHTML)
      }
      
      return content
    },
    htmlToMarkdown(html) {
      let md = html
      
      md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '# $1\n\n')
      md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '## $1\n\n')
      md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '### $1\n\n')
      md = md.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '#### $1\n\n')
      md = md.replace(/<h5[^>]*>([\s\S]*?)<\/h5>/gi, '##### $1\n\n')
      md = md.replace(/<h6[^>]*>([\s\S]*?)<\/h6>/gi, '###### $1\n\n')
      
      md = md.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**')
      md = md.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, '**$1**')
      md = md.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*')
      md = md.replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, '*$1*')
      
      md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
      
      md = md.replace(/<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*>/gi, '![$2]($1)')
      md = md.replace(/<img[^>]*src="([^"]*)"[^>]*>/gi, '![image]($1)')
      
      md = md.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (match, content) => {
        return content.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
      })
      md = md.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (match, content) => {
        let index = 1
        return content.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, () => {
          return `${index++}. $1\n`
        })
      })
      
      md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, '> $1\n')
      
      md = md.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
      
      md = md.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, '```\n$1\n```\n')
      
      md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '$1\n\n')
      md = md.replace(/<br\s*\/?>/gi, '\n')
      
      md = md.replace(/<[^>]+>/g, '')
      
      md = md.replace(/\n{3,}/g, '\n\n')
      
      return md.trim()
    }
  }
}
</script>

<style lang="stylus" scoped>
@require '../styles/wrapper.styl'

.page-export
  @extend $wrapper
  padding-top 1rem
  padding-bottom 1rem
  border-top 1px solid var(--borderColor)

.export-buttons
  display flex
  gap 0.8rem
  justify-content flex-end

.export-btn
  display inline-flex
  align-items center
  gap 0.4rem
  padding 0.5rem 1rem
  border 1px solid var(--borderColor)
  border-radius 4px
  background-color var(--mainBg)
  color var(--textColor)
  cursor pointer
  transition all 0.3s ease
  font-size 0.875rem
  outline none

  &:hover
    background-color var(--accentColor)
    color #fff
    border-color var(--accentColor)
    box-shadow 0 2px 8px rgba(0, 0, 0, 0.15)

  &:active
    transform scale(0.98)

  &:before
    font-size 1rem

.btn-text
  font-weight 500

.pdf-btn
  &:before
    content "\e600"

.epub-btn
  &:before
    content "\e601"

.md-btn
  &:before
    content "\e602"

@media (max-width $MQMobile)
  .export-buttons
    justify-content center
    flex-wrap wrap

  .export-btn
    flex 1
    max-width 120px
    justify-content center
</style>
