const storage = require('../../utils/storage.js');
const review = require('../../utils/review.js');
const util = require('../../utils/util.js');
const data = require('../../data/subjects.js');

Page({
  data: {
    errors: [],
    filteredErrors: [],
    activeSubject: 'all',
    searchKey: '',
    subjects: []
  },

  onShow() {
    this.loadSubjects();
    this.loadErrors();
  },

  loadSubjects() {
    this.setData({
      subjects: data.subjects || []
    });
  },

  loadErrors() {
    const errors = storage.getErrors() || [];
    const formatted = errors.map(item => {
      return Object.assign({}, item, {
        subjectName: util.getSubjectName(item.subject),
        subjectColor: util.getSubjectColor(item.subject),
        errorTypeName: util.getErrorTypeName(item.errorType),
        difficultyName: util.getDifficultyName(item.difficulty),
        difficultyColor: util.getDifficultyColor(item.difficulty),
        sourceName: util.getSourceName(item.source),
        formattedDate: util.formatDate(item.createdAt),
        reviewProgress: review.getReviewProgress(item.reviewCount),
        displayKnowledgePoints: (item.knowledgePoints || []).slice(0, 2)
      });
    });
    this.setData({ errors: formatted }, () => {
      this.updateFilter();
    });
  },

  filterBySubject(e) {
    const subject = e.currentTarget.dataset.subject;
    this.setData({ activeSubject: subject }, () => {
      this.updateFilter();
    });
  },

  onSearch(e) {
    this.setData({ searchKey: e.detail.value }, () => {
      this.updateFilter();
    });
  },

  updateFilter() {
    const { errors, activeSubject, searchKey } = this.data;
    let result = errors;

    if (activeSubject !== 'all') {
      result = result.filter(item => item.subject === activeSubject);
    }

    const key = (searchKey || '').trim().toLowerCase();
    if (key) {
      result = result.filter(item => {
        const inTitle = (item.title || '').toLowerCase().indexOf(key) !== -1;
        const inKnowledge = (item.knowledgePoints || []).some(kp => (kp || '').toLowerCase().indexOf(key) !== -1);
        return inTitle || inKnowledge;
      });
    }

    this.setData({ filteredErrors: result });
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id
    });
  },

  goToAdd() {
    wx.navigateTo({
      url: '/pages/add/add'
    });
  },

  deleteError(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定删除这道错题吗？',
      confirmColor: '#e64340',
      confirmText: '删除',
      success: (res) => {
        if (res.confirm) {
          storage.deleteError(id);
          wx.showToast({ title: '已删除', icon: 'success' });
          this.loadErrors();
        }
      }
    });
  }
});
