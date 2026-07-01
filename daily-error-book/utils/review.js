// utils/review.js - 艾宾浩斯遗忘曲线复习算法

// 复习间隔（天）:
// 第1次复习1天后, 第2次2天后, 第3次4天后, 第4次7天后, 第5次15天后, 第6次30天后
const REVIEW_INTERVALS = [1, 2, 4, 7, 15, 30];

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 根据当前复习次数和是否答对，计算下次复习时间戳
 * @param {number} reviewCount 当前已复习次数
 * @param {boolean} correct 本次是否答对
 * @returns {{nextReview: number, reviewCount: number, mastered: boolean}}
 *   - 答对：reviewCount+1，按间隔计算下次复习时间
 *   - 答错：reviewCount重置为0，下次复习时间为明天
 *   - 复习次数超过间隔数组长度，标记为已掌握
 */
function calculateNextReview(reviewCount, correct) {
  const now = Date.now();
  const count = reviewCount || 0;

  if (correct) {
    const newCount = count + 1;
    // 复习次数超过间隔数组长度，标记为已掌握
    if (newCount >= REVIEW_INTERVALS.length) {
      return {
        nextReview: 0,
        reviewCount: newCount,
        mastered: true
      };
    }
    const interval = REVIEW_INTERVALS[newCount];
    return {
      nextReview: now + interval * DAY_MS,
      reviewCount: newCount,
      mastered: false
    };
  }

  // 答错：reviewCount重置为0，下次复习时间为明天
  return {
    nextReview: now + DAY_MS,
    reviewCount: 0,
    mastered: false
  };
}

/**
 * 判断错题是否到了该复习的时间
 * @param {object} error 错题对象
 * @returns {boolean}
 */
function isDueForReview(error) {
  if (!error || error.mastered) {
    return false;
  }
  const now = Date.now();
  return error.nextReview <= now;
}

/**
 * 获取复习进度描述，如 "2/6" 表示已完成2次复习，共6次
 * @param {number} reviewCount 当前已复习次数
 * @returns {string}
 */
function getReviewProgress(reviewCount) {
  const count = reviewCount || 0;
  return count + '/' + REVIEW_INTERVALS.length;
}

module.exports = {
  REVIEW_INTERVALS,
  calculateNextReview,
  isDueForReview,
  getReviewProgress
};
