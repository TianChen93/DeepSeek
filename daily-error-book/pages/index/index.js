const storage = require('../../utils/storage.js')
const review = require('../../utils/review.js')
const util = require('../../utils/util.js')

Page({
  data: {
    todayReviews: [],
    stats: {},
    currentDate: '',
    weekDay: '',
    totalReviews: 0,
    masteredCount: 0,
    totalErrors: 0,
    tip: '每天坚持复习错题，让知识在遗忘曲线的拐点前被巩固，学习效率会大幅提升。'
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const todayReviews = storage.getTodayReview() || []
    const stats = storage.getStats() || {}
    const masteredCount = storage.getMasteredCount() || 0
    const now = Date.now()

    const total = review.REVIEW_INTERVALS.length
    const list = todayReviews.map(item => {
      const current = item.reviewCount || 0
      return Object.assign({}, item, {
        subjectName: util.getSubjectName(item.subject),
        subjectColor: util.getSubjectColor(item.subject),
        errorTypeName: util.getErrorTypeName(item.errorType),
        difficultyName: util.getDifficultyName(item.difficulty),
        difficultyColor: util.getDifficultyColor(item.difficulty),
        progressText: current + '/' + total,
        progressPercent: Math.min(100, Math.round((current / total) * 100))
      })
    })

    const totalErrors = stats.total != null ? stats.total : (storage.getErrors() || []).length

    this.setData({
      todayReviews: list,
      stats,
      masteredCount,
      totalErrors,
      totalReviews: list.length,
      currentDate: util.formatDate(now),
      weekDay: util.getWeekDay(now)
    })
  },

  goToReview(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/review/review?id=' + id
    })
  },

  goToErrorBook() {
    wx.switchTab({
      url: '/pages/errorbook/errorbook'
    })
  },

  goToAdd() {
    wx.navigateTo({
      url: '/pages/add/add'
    })
  },

  goToStats() {
    wx.switchTab({
      url: '/pages/stats/stats'
    })
  }
})
