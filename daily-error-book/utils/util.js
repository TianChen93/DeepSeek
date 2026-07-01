// utils/util.js - 通用工具函数

const { subjects, errorTypes, sources, difficulties } = require('../data/subjects.js');

// 数字补零
function pad(n) {
  return n < 10 ? '0' + n : '' + n;
}

/**
 * 格式化日期 YYYY-MM-DD
 * @param {number} timestamp 时间戳
 * @returns {string}
 */
function formatDate(timestamp) {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

/**
 * 格式化日期时间 YYYY-MM-DD HH:mm
 * @param {number} timestamp 时间戳
 * @returns {string}
 */
function formatDateTime(timestamp) {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  return formatDate(timestamp) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

/**
 * 生成唯一ID（用时间戳+随机数）
 * @returns {string}
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

/**
 * 获取学科中文名称
 * @param {string} key 学科key
 * @returns {string}
 */
function getSubjectName(key) {
  const item = subjects.find(function (s) { return s.key === key; });
  return item ? item.name : key;
}

/**
 * 获取学科颜色
 * @param {string} key 学科key
 * @returns {string}
 */
function getSubjectColor(key) {
  const item = subjects.find(function (s) { return s.key === key; });
  return item ? item.color : '#999999';
}

/**
 * 获取错误类型名称
 * @param {string} key 错误类型key
 * @returns {string}
 */
function getErrorTypeName(key) {
  const item = errorTypes.find(function (e) { return e.key === key; });
  return item ? item.name : key;
}

/**
 * 获取来源名称
 * @param {string} key 来源key
 * @returns {string}
 */
function getSourceName(key) {
  const item = sources.find(function (s) { return s.key === key; });
  return item ? item.name : key;
}

/**
 * 获取难度名称
 * @param {number} level 难度等级 1|2|3
 * @returns {string}
 */
function getDifficultyName(level) {
  const item = difficulties.find(function (d) { return d.level === level; });
  return item ? item.name : '';
}

/**
 * 获取难度颜色
 * @param {number} level 难度等级 1|2|3
 * @returns {string}
 */
function getDifficultyColor(level) {
  switch (level) {
    case 1: return '#7ED321';
    case 2: return '#F5A623';
    case 3: return '#D0021B';
    default: return '#999999';
  }
}

/**
 * 获取星期几
 * @param {number} timestamp 时间戳
 * @returns {string} 如 "周一"
 */
function getWeekDay(timestamp) {
  if (!timestamp) return '';
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const d = new Date(timestamp);
  return days[d.getDay()];
}

module.exports = {
  formatDate,
  formatDateTime,
  generateId,
  getSubjectName,
  getSubjectColor,
  getErrorTypeName,
  getSourceName,
  getDifficultyName,
  getDifficultyColor,
  getWeekDay
};
