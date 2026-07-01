const storage = require('../../utils/storage.js');
const util = require('../../utils/util.js');

const app = getApp();

Page({
  data: {
    userInfo: null,
    stats: {},
    masteryRate: 0,
    learnDays: 0,
    settings: {
      reminder: false,
      reminderTime: '20:00',
      autoReview: true
    },
    about: {
      version: '1.0.0'
    }
  },

  onShow() {
    this.loadUserInfo();
    this.loadStats();
    this.loadSettings();
  },

  loadUserInfo() {
    const userInfo = (app.globalData && app.globalData.userInfo) || wx.getStorageSync('userInfo') || null;
    this.setData({ userInfo: userInfo });
  },

  loadStats() {
    const stats = storage.getStats() || {};
    const total = stats.total || 0;
    const mastered = stats.mastered || 0;
    const masteryRate = total > 0 ? Math.round(mastered / total * 100) : 0;

    // 学习天数：从第一道错题录入开始计算
    const errors = storage.getErrors() || [];
    let learnDays = 0;
    if (errors.length > 0) {
      const firstTs = Math.min.apply(null, errors.map((e) => e.createdAt));
      const firstDay = new Date(firstTs);
      firstDay.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      learnDays = Math.floor((today.getTime() - firstDay.getTime()) / (24 * 60 * 60 * 1000)) + 1;
    }

    this.setData({ stats: stats, masteryRate: masteryRate, learnDays: learnDays });
  },

  loadSettings() {
    const settings = wx.getStorageSync('settings');
    if (settings && typeof settings === 'object') {
      this.setData({
        settings: Object.assign({}, this.data.settings, settings)
      });
    }
  },

  onLogin() {
    const self = this;
    if (wx.getUserProfile) {
      wx.getUserProfile({
        desc: '用于完善个人资料',
        success(res) {
          const userInfo = res.userInfo;
          self.saveUserInfo(userInfo);
        },
        fail() {
          self.useMockUser();
        }
      });
    } else {
      self.useMockUser();
    }
  },

  useMockUser() {
    const userInfo = {
      nickName: '学习者',
      avatarUrl: ''
    };
    this.saveUserInfo(userInfo);
  },

  saveUserInfo(userInfo) {
    this.setData({ userInfo: userInfo });
    if (app.globalData) {
      app.globalData.userInfo = userInfo;
    }
    wx.setStorageSync('userInfo', userInfo);
  },

  onLogout() {
    const self = this;
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success(res) {
        if (res.confirm) {
          self.setData({ userInfo: null });
          if (app.globalData) {
            app.globalData.userInfo = null;
          }
          wx.removeStorageSync('userInfo');
        }
      }
    });
  },

  toggleReminder(e) {
    const value = e.detail.value;
    this.setData({ 'settings.reminder': value });
    this.saveSettings();
    if (value) {
      wx.showToast({ title: '已开启复习提醒', icon: 'success' });
    }
  },

  onTimeChange(e) {
    const value = e.detail.value;
    this.setData({ 'settings.reminderTime': value });
    this.saveSettings();
  },

  toggleAutoReview(e) {
    const value = e.detail.value;
    this.setData({ 'settings.autoReview': value });
    this.saveSettings();
  },

  saveSettings() {
    wx.setStorageSync('settings', this.data.settings);
  },

  onExportData() {
    const errors = storage.getErrors() || [];
    if (errors.length === 0) {
      wx.showToast({ title: '暂无错题数据', icon: 'none' });
      return;
    }
    let text = '【每日错题集数据导出】\n';
    text += '导出时间：' + util.formatDate(Date.now()) + '\n';
    text += '错题总数：' + errors.length + '\n';
    text += '------------------------\n';
    errors.forEach((e, idx) => {
      text += (idx + 1) + '. [' + util.getSubjectName(e.subject) + '] ' + (e.title || '') + '\n';
      if (e.knowledgePoints && e.knowledgePoints.length) {
        text += '   知识点：' + e.knowledgePoints.join('、') + '\n';
      }
      if (e.myAnswer) {
        text += '   我的答案：' + e.myAnswer + '\n';
      }
      if (e.answer) {
        text += '   正确答案：' + e.answer + '\n';
      }
      text += '   录入时间：' + util.formatDate(e.createdAt) + '\n';
      text += '   状态：' + (e.mastered ? '已掌握' : '待复习') + '\n';
      text += '------------------------\n';
    });
    wx.setClipboardData({
      data: text,
      success() {
        wx.showToast({ title: '已复制到剪贴板', icon: 'success' });
      }
    });
  },

  onClearData() {
    const self = this;
    wx.showModal({
      title: '确认清空',
      content: '将清空所有错题数据，且不可恢复，确定继续吗？',
      confirmColor: '#e54d42',
      success(res) {
        if (res.confirm) {
          wx.clearStorageSync();
          if (app.globalData) {
            app.globalData.userInfo = null;
          }
          self.setData({
            userInfo: null,
            stats: { total: 0, mastered: 0, pending: 0, todayCount: 0, subjectStats: {}, errorTypeStats: {} },
            masteryRate: 0,
            learnDays: 0,
            settings: { reminder: false, reminderTime: '20:00', autoReview: true }
          });
          wx.showToast({ title: '数据已清空', icon: 'success' });
        }
      }
    });
  },

  onAbout() {
    wx.showModal({
      title: '关于每日错题集',
      content: '版本：v' + this.data.about.version + '\n\n每日错题集——帮助你记录错题、科学复习、巩固知识，养成每日学习好习惯。',
      showCancel: false,
      confirmText: '知道了'
    });
  }
});
