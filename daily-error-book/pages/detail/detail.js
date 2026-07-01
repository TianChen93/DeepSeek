const storage = require('../../utils/storage.js');
const review = require('../../utils/review.js');
const util = require('../../utils/util.js');

Page({
  data: {
    error: null,
    loading: true,
    reviewHistoryDisplay: []
  },

  onLoad(options) {
    if (options.id) {
      this.loadError(options.id);
    } else {
      this.setData({ loading: false });
      wx.showToast({ title: '参数错误', icon: 'none' });
    }
  },

  loadError(id) {
    const error = storage.getError(id);
    if (!error) {
      this.setData({ loading: false });
      wx.showToast({ title: '错题不存在', icon: 'none' });
      return;
    }
    const formatted = Object.assign({}, error, {
      subjectName: util.getSubjectName(error.subject),
      subjectColor: util.getSubjectColor(error.subject),
      errorTypeName: util.getErrorTypeName(error.errorType),
      difficultyName: util.getDifficultyName(error.difficulty),
      difficultyColor: util.getDifficultyColor(error.difficulty),
      sourceName: util.getSourceName(error.source),
      formattedCreatedAt: util.formatDateTime(error.createdAt),
      formattedLastReview: error.lastReview ? util.formatDateTime(error.lastReview) : '尚未复习',
      formattedNextReview: error.nextReview ? util.formatDateTime(error.nextReview) : '待安排',
      reviewProgress: review.getReviewProgress(error.reviewCount),
      totalSteps: review.REVIEW_INTERVALS.length
    });
    const reviewHistoryDisplay = (error.reviewHistory || []).map(item => ({
      date: util.formatDateTime(item.date),
      correct: item.correct,
      resultText: item.correct ? '正确' : '错误'
    }));
    this.setData({
      error: formatted,
      reviewHistoryDisplay: reviewHistoryDisplay,
      loading: false
    });
  },

  previewImage(e) {
    const src = e.currentTarget.dataset.src;
    wx.previewImage({
      current: src,
      urls: this.data.error.images
    });
  },

  goToReview() {
    const id = this.data.error.id;
    wx.navigateTo({
      url: '/pages/review/review?id=' + id
    });
  },

  onEdit() {
    const id = this.data.error.id;
    wx.navigateTo({
      url: '/pages/add/add?id=' + id
    });
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定删除这道错题吗？',
      confirmColor: '#e64340',
      confirmText: '删除',
      success: (res) => {
        if (res.confirm) {
          storage.deleteError(this.data.error.id);
          wx.showToast({ title: '已删除', icon: 'success' });
          setTimeout(() => {
            wx.navigateBack();
          }, 800);
        }
      }
    });
  }
});
