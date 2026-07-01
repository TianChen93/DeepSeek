const storage = require('../../utils/storage.js')
const review = require('../../utils/review.js')
const util = require('../../utils/util.js')

Page({
  data: {
    error: null,
    showAnswer: false,
    loading: true,
    progressText: '',
    progressPercent: 0,
    encouragement: ''
  },

  onLoad(options) {
    const id = options.id
    if (!id) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1000)
      return
    }
    this.loadError(id)
  },

  loadError(id) {
    const error = storage.getError(id)
    if (!error) {
      wx.showToast({ title: '错题不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1000)
      return
    }

    const total = review.REVIEW_INTERVALS.length
    const current = error.reviewCount || 0
    const progressText = current + '/' + total
    const progressPercent = Math.min(100, Math.round((current / total) * 100))

    const errorData = Object.assign({}, error, {
      subjectName: util.getSubjectName(error.subject),
      subjectColor: util.getSubjectColor(error.subject),
      errorTypeName: util.getErrorTypeName(error.errorType),
      difficultyName: util.getDifficultyName(error.difficulty),
      difficultyColor: util.getDifficultyColor(error.difficulty),
      sourceName: util.getSourceName(error.source)
    })

    let encouragement = ''
    if (current === 0) {
      encouragement = '这是第一次复习，认真回想一下当时为什么做错。'
    } else if (current < total) {
      encouragement = '已经复习 ' + current + ' 次，继续保持节奏，记忆会越来越牢。'
    } else {
      encouragement = '太棒了，这道题你已经完全掌握！'
    }

    this.setData({
      error: errorData,
      progressText,
      progressPercent,
      encouragement,
      loading: false
    })
  },

  toggleAnswer() {
    this.setData({ showAnswer: !this.data.showAnswer })
  },

  previewImage(e) {
    const src = e.currentTarget.dataset.src
    const urls = this.data.error.images || []
    wx.previewImage({
      current: src,
      urls: urls
    })
  },

  markCorrect() {
    const error = this.data.error
    const result = review.calculateNextReview(error.reviewCount, true)
    const now = Date.now()

    error.reviewCount = result.reviewCount
    error.nextReview = result.nextReview
    error.lastReview = now
    error.reviewHistory = (error.reviewHistory || []).concat([{ date: now, correct: true }])

    const total = review.REVIEW_INTERVALS.length
    if (error.reviewCount >= total) {
      error.mastered = true
    }

    storage.updateError(error)

    wx.showToast({
      title: error.mastered ? '已完全掌握' : '答对了，继续加油',
      icon: 'success'
    })
    setTimeout(() => wx.navigateBack(), 1200)
  },

  markWrong() {
    const error = this.data.error
    const result = review.calculateNextReview(error.reviewCount, false)
    const now = Date.now()

    error.reviewCount = result.reviewCount
    error.nextReview = result.nextReview
    error.lastReview = now
    error.reviewHistory = (error.reviewHistory || []).concat([{ date: now, correct: false }])

    storage.updateError(error)

    wx.showToast({ title: '没关系，下次会更好', icon: 'none' })
    setTimeout(() => wx.navigateBack(), 1200)
  }
})
