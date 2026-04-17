const STORAGE_KEY = 'vdoing_reading_history'
const MAX_HISTORY_LENGTH = 50
const PREFERENCE_DECAY_RATE = 0.95

export function getReadingHistory() {
  try {
    const history = localStorage.getItem(STORAGE_KEY)
    return history ? JSON.parse(history) : []
  } catch (e) {
    console.error('Failed to get reading history:', e)
    return []
  }
}

export function saveReadingHistory(history) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
  } catch (e) {
    console.error('Failed to save reading history:', e)
  }
}

export function addToReadingHistory(page) {
  const history = getReadingHistory()
  const existingIndex = history.findIndex(item => item.path === page.path)
  
  const readingRecord = {
    path: page.path,
    title: page.title,
    categories: page.frontmatter.categories || [],
    tags: page.frontmatter.tags || [],
    readAt: Date.now(),
    readCount: 1
  }

  if (existingIndex !== -1) {
    const existing = history[existingIndex]
    readingRecord.readCount = existing.readCount + 1
    history.splice(existingIndex, 1)
  }

  history.unshift(readingRecord)
  
  if (history.length > MAX_HISTORY_LENGTH) {
    history.splice(MAX_HISTORY_LENGTH)
  }

  saveReadingHistory(history)
  return history
}

export function getUserPreferences() {
  const history = getReadingHistory()
  const now = Date.now()
  const categoryWeights = {}
  const tagWeights = {}

  history.forEach((record, index) => {
    const timeDecay = Math.pow(PREFERENCE_DECAY_RATE, index)
    const countWeight = Math.min(record.readCount, 5)
    const recencyDecay = 1 / (1 + (now - record.readAt) / (1000 * 60 * 60 * 24 * 7))
    
    const weight = timeDecay * countWeight * recencyDecay

    record.categories.forEach(category => {
      if (!categoryWeights[category]) {
        categoryWeights[category] = 0
      }
      categoryWeights[category] += weight
    })

    record.tags.forEach(tag => {
      if (!tagWeights[tag]) {
        tagWeights[tag] = 0
      }
      tagWeights[tag] += weight
    })
  })

  return {
    categories: sortByWeight(categoryWeights),
    tags: sortByWeight(tagWeights)
  }
}

function sortByWeight(weights) {
  return Object.entries(weights)
    .map(([key, weight]) => ({ key, weight }))
    .sort((a, b) => b.weight - a.weight)
}

export function getRecommendedPosts(posts, currentPage, limit = 5) {
  if (!posts || posts.length === 0) {
    return []
  }

  const preferences = getUserPreferences()
  const history = getReadingHistory()
  const readPaths = new Set(history.map(item => item.path))
  readPaths.add(currentPage.path)

  const availablePosts = posts.filter(post => !readPaths.has(post.path))

  if (availablePosts.length === 0) {
    return posts.slice(0, limit)
  }

  const scoredPosts = availablePosts.map(post => {
    const score = calculatePostScore(post, preferences, currentPage)
    return { ...post, score }
  })

  scoredPosts.sort((a, b) => b.score - a.score)

  return scoredPosts.slice(0, limit)
}

function calculatePostScore(post, preferences, currentPage) {
  let score = 0
  
  const categories = post.frontmatter.categories || []
  const tags = post.frontmatter.tags || []
  
  const currentCategories = currentPage.frontmatter.categories || []
  const currentTags = currentPage.frontmatter.tags || []

  categories.forEach(category => {
    const pref = preferences.categories.find(p => p.key === category)
    if (pref) {
      score += pref.weight * 2
    }
    
    if (currentCategories.includes(category)) {
      score += 5
    }
  })

  tags.forEach(tag => {
    const pref = preferences.tags.find(p => p.key === tag)
    if (pref) {
      score += pref.weight
    }
    
    if (currentTags.includes(tag)) {
      score += 3
    }
  })

  const dateStr = post.frontmatter.date || post.lastUpdated
  if (dateStr) {
    const postDate = new Date(dateStr)
    const now = new Date()
    const daysAgo = (now - postDate) / (1000 * 60 * 60 * 24)
    if (daysAgo < 30) {
      score += (30 - daysAgo) / 30
    }
  }

  return score
}

export function getRelatedPosts(posts, currentPage, limit = 3) {
  if (!posts || posts.length === 0) {
    return []
  }

  const currentCategories = currentPage.frontmatter.categories || []
  const currentTags = currentPage.frontmatter.tags || []

  const relatedPosts = posts.filter(post => {
    if (post.path === currentPage.path) return false
    
    const categories = post.frontmatter.categories || []
    const tags = post.frontmatter.tags || []
    
    const hasCommonCategory = categories.some(c => currentCategories.includes(c))
    const hasCommonTag = tags.some(t => currentTags.includes(t))
    
    return hasCommonCategory || hasCommonTag
  })

  const scoredPosts = relatedPosts.map(post => {
    let score = 0
    const categories = post.frontmatter.categories || []
    const tags = post.frontmatter.tags || []

    categories.forEach(category => {
      if (currentCategories.includes(category)) {
        score += 5
      }
    })

    tags.forEach(tag => {
      if (currentTags.includes(tag)) {
        score += 3
      }
    })

    return { ...post, score }
  })

  scoredPosts.sort((a, b) => b.score - a.score)

  return scoredPosts.slice(0, limit)
}

export function clearReadingHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return true
  } catch (e) {
    console.error('Failed to clear reading history:', e)
    return false
  }
}
