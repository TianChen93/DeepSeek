// app.js - 小程序入口文件
const { subjects: defaultSubjects } = require('./data/subjects.js')

App({
  globalData: {
    userInfo: null,
    subjects: []
  },

  onLaunch: function () {
    // 从本地存储加载用户设置
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.globalData.userInfo = userInfo
    }

    const subjects = wx.getStorageSync('subjects')
    if (subjects && subjects.length) {
      this.globalData.subjects = subjects
    } else {
      // 首次使用，使用默认学科列表
      this.globalData.subjects = defaultSubjects
    }
  },

  // 全局方法：获取用户信息（带缓存）
  getUserInfo: function () {
    return new Promise((resolve, reject) => {
      if (this.globalData.userInfo) {
        resolve(this.globalData.userInfo)
      } else {
        wx.getUserInfo({
          success: res => {
            this.globalData.userInfo = res.userInfo
            wx.setStorageSync('userInfo', res.userInfo)
            resolve(res.userInfo)
          },
          fail: err => {
            reject(err)
          }
        })
      }
    })
  }
})
