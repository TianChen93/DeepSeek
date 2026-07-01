const storage = require('../../utils/storage.js');
const util = require('../../utils/util.js');
const data = require('../../data/subjects.js');

Page({
  data: {
    stats: {},
    masteryRate: 0,
    subjectList: [],
    errorTypeList: [],
    recentErrors: [],
    maxSubjectCount: 0,
    maxErrorTypeCount: 0,
    trendData: [],
    maxTrendCount: 1,
    hasTrendData: false
  },

  onShow() {
    this.loadStats();
  },

  loadStats() {
    const stats = storage.getStats() || {};
    const total = stats.total || 0;
    const mastered = stats.mastered || 0;

    // 掌握率
    const masteryRate = total > 0 ? Math.round(mastered / total * 100) : 0;

    // 学科分布
    const subjectStats = stats.subjectStats || {};
    const subjectList = (data.subjects || []).map((s) => {
      const count = subjectStats[s.key] || 0;
      return {
        key: s.key,
        name: util.getSubjectName(s.key),
        color: util.getSubjectColor(s.key),
        count: count,
        percentage: total > 0 ? Math.round(count / total * 100) : 0,
        widthPercent: 0
      };
    }).filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);
    const maxSubjectCount = Math.max.apply(null, subjectList.map((s) => s.count).concat([1]));
    subjectList.forEach((s) => {
      s.widthPercent = Math.round(s.count / maxSubjectCount * 100);
    });

    // 错误类型分析
    const errorTypeStats = stats.errorTypeStats || {};
    const errorTypeList = (data.errorTypes || []).map((e) => {
      const count = errorTypeStats[e.key] || 0;
      return {
        key: e.key,
        name: util.getErrorTypeName(e.key),
        count: count,
        percentage: total > 0 ? Math.round(count / total * 100) : 0,
        widthPercent: 0
      };
    }).filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);
    const maxErrorTypeCount = Math.max.apply(null, errorTypeList.map((e) => e.count).concat([1]));
    errorTypeList.forEach((e) => {
      e.widthPercent = Math.round(e.count / maxErrorTypeCount * 100);
    });

    // 近7天录入趋势
    const errors = storage.getErrors() || [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const oneDay = 24 * 60 * 60 * 1000;
    const trendData = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = today.getTime() - i * oneDay;
      const dayEnd = dayStart + oneDay;
      const count = errors.filter((e) => e.createdAt >= dayStart && e.createdAt < dayEnd).length;
      const d = new Date(dayStart);
      const label = (d.getMonth() + 1) + '-' + d.getDate();
      trendData.push({
        date: dayStart,
        count: count,
        label: label,
        heightPercent: 0
      });
    }
    const rawMax = Math.max.apply(null, trendData.map((d) => d.count).concat([0]));
    const hasTrendData = rawMax > 0;
    const maxTrendCount = Math.max(rawMax, 1);
    trendData.forEach((d) => {
      d.heightPercent = Math.round(d.count / maxTrendCount * 100);
    });

    // 最近错题
    const recentErrors = errors.slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 5).map((e) => {
      return {
        id: e.id,
        title: e.title,
        subject: e.subject,
        subjectName: util.getSubjectName(e.subject),
        subjectColor: util.getSubjectColor(e.subject),
        dateText: util.formatDate(e.createdAt)
      };
    });

    this.setData({
      stats: stats,
      masteryRate: masteryRate,
      subjectList: subjectList,
      errorTypeList: errorTypeList,
      maxSubjectCount: maxSubjectCount,
      maxErrorTypeCount: maxErrorTypeCount,
      trendData: trendData,
      maxTrendCount: maxTrendCount,
      hasTrendData: hasTrendData,
      recentErrors: recentErrors
    });
  },

  goToErrorBook() {
    wx.switchTab({ url: '/pages/errorbook/errorbook' });
  },

  goToAdd() {
    wx.navigateTo({ url: '/pages/add/add' });
  }
});
