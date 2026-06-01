/**
 * 💕 工具函数
 * 日期计算、文本处理等通用功能
 */

/**
 * 计算纪念日倒计时
 * @param {string} dateStr - 日期 YYYY-MM-DD
 * @returns {{ days: number, isPast: boolean, desc: string }}
 */
function countdown(dateStr) {
  if (!dateStr) return { days: 0, isPast: false, desc: '' };

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);

  const diffTime = target.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays > 0) {
    return {
      days: diffDays,
      isPast: false,
      desc: `还有 ${diffDays} 天`
    };
  } else if (diffDays === 0) {
    return {
      days: 0,
      isPast: false,
      desc: '🎉 就是今天！'
    };
  } else {
    return {
      days: Math.abs(diffDays),
      isPast: true,
      desc: `已过 ${Math.abs(diffDays)} 天`
    };
  }
}

/**
 * 计算在一起的天数
 */
function daysTogether(startDate) {
  if (!startDate) return 0;
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * 心情emoji列表
 */
const MOOD_LIST = [
  { emoji: '😊', label: '开心' },
  { emoji: '🥰', label: '甜蜜' },
  { emoji: '😢', label: '难过' },
  { emoji: '😡', label: '生气' },
  { emoji: '😴', label: '困倦' },
  { emoji: '🥳', label: '兴奋' },
  { emoji: '😌', label: '平静' },
  { emoji: '🤩', label: '惊喜' },
  { emoji: '🥺', label: '委屈' },
  { emoji: '❤️', label: '深爱' },
  { emoji: '💔', label: '心碎' },
  { emoji: '😤', label: '烦躁' }
];

/**
 * 获取心情列表
 */
function getMoodList() {
  return MOOD_LIST;
}

/**
 * 浪漫文案列表（首页随机展示）
 */
const ROMANTIC_QUOTES = [
  '遇见你，是我一生最美好的意外✨',
  '与你在一起的每一天，都是情人节🌹',
  '世界那么大，我只想要你💕',
  '你的笑容，是我最大的幸福😊',
  '余生漫漫，皆是你❤️',
  '最好的爱情，是一起变成更好的自己🌱',
  '你是我藏在循环里的唯一变量💻',
  '我的心里只有你，从一而终💝',
  '与你共度的时光，都是好时光🌟',
  '你是我平淡生活里的星辰大海🌊',
  '因为你，我变成了更好的自己🌈',
  '三餐四季，温柔有趣，皆是你🏠',
  '想和你一起，看遍世间所有美好🌍',
  '遇见你之后，每个日子都值得期待🎀'
];

/**
 * 获取随机浪漫文案
 */
function getRandomQuote() {
  const idx = Math.floor(Math.random() * ROMANTIC_QUOTES.length);
  return ROMANTIC_QUOTES[idx];
}

/**
 * 截断文本
 */
function truncate(text, maxLen = 50) {
  if (!text) return '';
  return text.length > maxLen ? text.substring(0, maxLen) + '...' : text;
}

module.exports = {
  countdown,
  daysTogether,
  getMoodList,
  getRandomQuote,
  truncate,
  MOOD_LIST,
  ROMANTIC_QUOTES
};
