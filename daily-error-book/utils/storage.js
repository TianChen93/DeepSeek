// utils/storage.js - 本地存储工具
// 使用 wx.getStorageSync / wx.setStorageSync 管理错题数据

const { generateId } = require('./util.js');
const { REVIEW_INTERVALS } = require('./review.js');

const STORAGE_KEY = 'errorList';
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 读取本地存储的错题数组（首次使用时返回空数组）
 * @returns {Array}
 */
function readList() {
  const list = wx.getStorageSync(STORAGE_KEY);
  return Array.isArray(list) ? list : [];
}

/**
 * 写入错题数组到本地存储
 * @param {Array} list
 */
function writeList(list) {
  wx.setStorageSync(STORAGE_KEY, list || []);
}

/**
 * 获取所有错题数组，按 createdAt 降序
 * @returns {Array}
 */
function getErrors() {
  const list = readList();
  return list.slice().sort(function (a, b) {
    return b.createdAt - a.createdAt;
  });
}

/**
 * 根据 id 获取单个错题
 * @param {string} id
 * @returns {object|null}
 */
function getError(id) {
  const list = readList();
  const item = list.find(function (e) { return e.id === id; });
  return item || null;
}

/**
 * 添加新错题
 * 自动设置 id, createdAt, reviewCount=0, nextReview, lastReview=0, mastered=false, reviewHistory=[]
 * @param {object} error 错题对象（由调用方提供 subject/title/content 等业务字段）
 * @returns {object} 新建并保存后的错题对象
 */
function addError(error) {
  const list = readList();
  const now = Date.now();
  // 新错题首次复习间隔为 REVIEW_INTERVALS[0] 天后
  const firstInterval = (REVIEW_INTERVALS[0] || 1) * DAY_MS;

  const newError = Object.assign({}, error, {
    id: generateId(),
    createdAt: now,
    reviewCount: 0,
    nextReview: now + firstInterval,
    lastReview: 0,
    mastered: false,
    reviewHistory: []
  });

  list.push(newError);
  writeList(list);
  return newError;
}

/**
 * 更新错题
 * @param {object} error 错题对象（须包含 id）
 * @returns {object|null}
 */
function updateError(error) {
  if (!error || !error.id) return null;
  const list = readList();
  const index = list.findIndex(function (e) { return e.id === error.id; });
  if (index === -1) return null;
  list[index] = Object.assign({}, list[index], error);
  writeList(list);
  return list[index];
}

/**
 * 删除错题
 * @param {string} id
 * @returns {boolean}
 */
function deleteError(id) {
  let list = readList();
  list = list.filter(function (e) { return e.id !== id; });
  writeList(list);
  return true;
}

/**
 * 获取今日待复习的错题（nextReview <= 当前时间 且 mastered === false）
 * @returns {Array} 按 nextReview 升序
 */
function getTodayReview() {
  const list = readList();
  const now = Date.now();
  return list.filter(function (e) {
    return !e.mastered && e.nextReview <= now;
  }).sort(function (a, b) {
    return a.nextReview - b.nextReview;
  });
}

/**
 * 获取已掌握的错题数量
 * @returns {number}
 */
function getMasteredCount() {
  const list = readList();
  return list.filter(function (e) { return e.mastered; }).length;
}

/**
 * 获取统计数据
 * @returns {{total:number, mastered:number, pending:number, todayCount:number, subjectStats:object, errorTypeStats:object}}
 */
function getStats() {
  const list = readList();
  const now = Date.now();

  let mastered = 0;
  let todayCount = 0;
  const subjectStats = {};
  const errorTypeStats = {};

  list.forEach(function (e) {
    if (e.mastered) {
      mastered++;
    } else if (e.nextReview <= now) {
      todayCount++;
    }
    if (e.subject) {
      subjectStats[e.subject] = (subjectStats[e.subject] || 0) + 1;
    }
    if (e.errorType) {
      errorTypeStats[e.errorType] = (errorTypeStats[e.errorType] || 0) + 1;
    }
  });

  return {
    total: list.length,
    mastered: mastered,
    pending: list.length - mastered,
    todayCount: todayCount,
    subjectStats: subjectStats,
    errorTypeStats: errorTypeStats
  };
}

module.exports = {
  getErrors,
  getError,
  addError,
  updateError,
  deleteError,
  getTodayReview,
  getMasteredCount,
  getStats
};
