const STORAGE_KEY = 'vuepress_reading_stats'
const SESSION_KEY = 'vuepress_reading_session'

function generateSessionId() {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

function getSessionId() {
  let sessionId = localStorage.getItem(SESSION_KEY)
  if (!sessionId) {
    sessionId = generateSessionId()
    localStorage.setItem(SESSION_KEY, sessionId)
  }
  return sessionId
}

function getReadingStats() {
  const stats = localStorage.getItem(STORAGE_KEY)
  return stats ? JSON.parse(stats) : {
    articles: {},
    sessions: [],
    totalReads: 0,
    totalTime: 0
  }
}

function saveReadingStats(stats) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
}

function normalizePath(path) {
  return path.replace(/\.html$/, '').replace(/\/$/, '')
}

function recordPageView(path) {
  const stats = getReadingStats()
  const normalizedPath = normalizePath(path)
  const sessionId = getSessionId()
  
  if (!stats.articles[normalizedPath]) {
    stats.articles[normalizedPath] = {
      path: normalizedPath,
      readCount: 0,
      totalTime: 0,
      avgTime: 0,
      firstReadTime: null,
      lastReadTime: null,
      uniqueSessions: new Set()
    }
  }
  
  const article = stats.articles[normalizedPath]
  const isNewSession = !article.uniqueSessions.has(sessionId)
  
  if (isNewSession) {
    article.readCount++
    article.uniqueSessions.add(sessionId)
    stats.totalReads++
    
    if (!article.firstReadTime) {
      article.firstReadTime = Date.now()
    }
    article.lastReadTime = Date.now()
  }
  
  saveReadingStats(stats)
  
  return {
    readCount: article.readCount,
    avgTime: article.avgTime,
    isNewSession
  }
}

function recordPageLeave(path, timeSpent) {
  const stats = getReadingStats()
  const normalizedPath = normalizePath(path)
  const sessionId = getSessionId()
  
  if (stats.articles[normalizedPath]) {
    const article = stats.articles[normalizedPath]
    article.totalTime += timeSpent
    article.avgTime = article.totalTime / article.readCount
    stats.totalTime += timeSpent
    
    stats.sessions.push({
      sessionId,
      path: normalizedPath,
      timeSpent,
      timestamp: Date.now()
    })
    
    saveReadingStats(stats)
  }
}

function getArticleStats(path) {
  const stats = getReadingStats()
  const normalizedPath = normalizePath(path)
  return stats.articles[normalizedPath] || null
}

function getAllStats() {
  return getReadingStats()
}

function getReadingReport() {
  const stats = getReadingStats()
  const articles = Object.values(stats.articles)
  
  const sortedByReads = [...articles].sort((a, b) => b.readCount - a.readCount)
  const sortedByTime = [...articles].sort((a, b) => b.avgTime - a.avgTime)
  
  const totalArticles = articles.length
  const totalReads = stats.totalReads
  const totalTime = stats.totalTime
  const avgTimePerArticle = totalArticles > 0 ? totalTime / totalArticles : 0
  const avgTimePerRead = totalReads > 0 ? totalTime / totalReads : 0
  
  return {
    summary: {
      totalArticles,
      totalReads,
      totalTime,
      avgTimePerArticle,
      avgTimePerRead
    },
    topArticlesByReads: sortedByReads.slice(0, 10),
    topArticlesByTime: sortedByTime.slice(0, 10),
    allArticles: articles
  }
}

function formatTime(ms) {
  if (ms < 1000) return '0秒'
  if (ms < 60000) return Math.floor(ms / 1000) + '秒'
  if (ms < 3600000) return Math.floor(ms / 60000) + '分' + Math.floor((ms % 60000) / 1000) + '秒'
  return Math.floor(ms / 3600000) + '小时' + Math.floor((ms % 3600000) / 60000) + '分'
}

function clearStats() {
  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(SESSION_KEY)
}

export {
  getReadingStats,
  saveReadingStats,
  recordPageView,
  recordPageLeave,
  getArticleStats,
  getAllStats,
  getReadingReport,
  formatTime,
  clearStats,
  normalizePath
}
