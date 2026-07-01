// data/subjects.js - 学科与分类常量数据

const subjects = [
  { key: 'math', name: '数学', color: '#4A90D9' },
  { key: 'physics', name: '物理', color: '#F5A623' },
  { key: 'chemistry', name: '化学', color: '#7ED321' },
  { key: 'chinese', name: '语文', color: '#D0021B' },
  { key: 'english', name: '英语', color: '#9013FE' },
  { key: 'biology', name: '生物', color: '#50E3C2' },
  { key: 'history', name: '历史', color: '#B8860B' },
  { key: 'geography', name: '地理', color: '#417505' }
];

const errorTypes = [
  { key: 'concept', name: '概念模糊' },
  { key: 'calculation', name: '计算失误' },
  { key: 'careless', name: '粗心大意' },
  { key: 'unknown', name: '其他' }
];

const sources = [
  { key: 'homework', name: '作业' },
  { key: 'exam', name: '考试' },
  { key: 'practice', name: '练习册' }
];

const difficulties = [
  { level: 1, name: '简单' },
  { level: 2, name: '中等' },
  { level: 3, name: '困难' }
];

module.exports = { subjects, errorTypes, sources, difficulties };
