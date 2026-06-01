/**
 * 💕 数据存储管理模块
 * 封装所有 CRUD 操作，统一通过 app.getData / app.saveData 读写本地缓存
 * 所有数据持久化到微信本地存储，退出小程序不丢失
 */

const app = getApp();

/** ==================== 情侣信息 ==================== */

function getCouple() {
  const data = app.getData();
  const c = data.couple || {};
  return {
    name1: c.name1 || 'TA',
    name2: c.name2 || '你',
    avatar1: c.avatar1 || '',
    avatar2: c.avatar2 || '',
    startDate: c.startDate || '',
    nicknames: {
      me: (c.nicknames && c.nicknames.me) || '我',
      ta: (c.nicknames && c.nicknames.ta) || 'TA'
    }
  };
}

function saveCouple(couple) {
  const data = app.getData();
  // 保确保 nicknames 字段完整
  const merged = {
    ...data.couple,
    ...couple,
    nicknames: {
      me: '我',
      ta: 'TA',
      ...((data.couple && data.couple.nicknames) || {}),
      ...((couple && couple.nicknames) || {})
    }
  };
  data.couple = merged;
  app.saveData(data);
  return data.couple;
}

/** ==================== 日常随笔 ==================== */

/**
 * 获取所有随笔（按日期倒序）
 */
function getDiaries() {
  const data = app.getData();
  return (data.diaries || []).sort((a, b) => b.createTime - a.createTime);
}

/**
 * 获取单个随笔详情
 */
function getDiaryById(id) {
  const data = app.getData();
  return (data.diaries || []).find(d => d.id === id) || null;
}

/**
 * 新增随笔
 */
function addDiary(diary) {
  const data = app.getData();
  if (!data.diaries) data.diaries = [];
  const newDiary = {
    id: generateId('diary'),
    title: diary.title || '',
    content: diary.content || '',
    images: diary.images || [],
    mood: diary.mood || '',
    weather: diary.weather || '',
    author: diary.author || '你',
    createTime: Date.now(),
    updateTime: Date.now()
  };
  data.diaries.unshift(newDiary);
  app.saveData(data);
  return newDiary;
}

/**
 * 更新随笔
 */
function updateDiary(id, updates) {
  const data = app.getData();
  const idx = (data.diaries || []).findIndex(d => d.id === id);
  if (idx === -1) return null;
  data.diaries[idx] = { ...data.diaries[idx], ...updates, updateTime: Date.now() };
  app.saveData(data);
  return data.diaries[idx];
}

/**
 * 删除随笔
 */
function deleteDiary(id) {
  const data = app.getData();
  data.diaries = (data.diaries || []).filter(d => d.id !== id);
  app.saveData(data);
}

/** ==================== 甜蜜相册 ==================== */

/**
 * 获取所有照片（按日期倒序）
 */
function getPhotos() {
  const data = app.getData();
  return (data.photos || []).sort((a, b) => b.createTime - a.createTime);
}

/**
 * 新增照片
 */
function addPhoto(photo) {
  const data = app.getData();
  if (!data.photos) data.photos = [];
  const newPhoto = {
    id: generateId('photo'),
    url: photo.url || '',
    desc: photo.desc || '',
    author: photo.author || '你',
    createTime: Date.now()
  };
  data.photos.unshift(newPhoto);
  app.saveData(data);
  return newPhoto;
}

/**
 * 删除照片
 */
function deletePhoto(id) {
  const data = app.getData();
  data.photos = (data.photos || []).filter(p => p.id !== id);
  app.saveData(data);
}

/** ==================== 纪念日 ==================== */

/**
 * 获取所有纪念日
 */
function getAnniversaries() {
  const data = app.getData();
  return data.anniversaries || [];
}

/**
 * 新增纪念日
 */
function addAnniversary(item) {
  const data = app.getData();
  if (!data.anniversaries) data.anniversaries = [];
  const newItem = {
    id: generateId('anniv'),
    name: item.name || '纪念日',
    date: item.date || '',
    isStart: item.isStart || false,
    remind: item.remind !== false,
    createTime: Date.now()
  };
  data.anniversaries.push(newItem);
  app.saveData(data);
  return newItem;
}

/**
 * 更新纪念日
 */
function updateAnniversary(id, updates) {
  const data = app.getData();
  const idx = (data.anniversaries || []).findIndex(a => a.id === id);
  if (idx === -1) return null;
  data.anniversaries[idx] = { ...data.anniversaries[idx], ...updates };
  app.saveData(data);
  return data.anniversaries[idx];
}

/**
 * 删除纪念日
 */
function deleteAnniversary(id) {
  const data = app.getData();
  data.anniversaries = (data.anniversaries || []).filter(a => a.id !== id);
  app.saveData(data);
}

/** ==================== 心情打卡 ==================== */

/**
 * 获取心情记录（按日期倒序）
 */
function getMoods() {
  const data = app.getData();
  return (data.moods || []).sort((a, b) => b.date - a.date);
}

/**
 * 新增心情记录（每天只能一条）
 */
function addMood(mood) {
  const data = app.getData();
  if (!data.moods) data.moods = [];

  // 检查今天是否已打卡
  const today = app.getTodayStr();
  const todayIdx = data.moods.findIndex(m => m.dateStr === today);
  const newMood = {
    id: generateId('mood'),
    emoji: mood.emoji || '😊',
    note: mood.note || '',
    author: mood.author || '你',
    date: Date.now(),
    dateStr: today
  };

  if (todayIdx >= 0) {
    // 覆盖今天的记录
    data.moods[todayIdx] = { ...data.moods[todayIdx], ...newMood };
  } else {
    data.moods.unshift(newMood);
  }
  app.saveData(data);
  return newMood;
}

/**
 * 获取今天心情
 */
function getTodayMood() {
  const data = app.getData();
  const today = app.getTodayStr();
  return (data.moods || []).find(m => m.dateStr === today) || null;
}

/**
 * 删除指定日期的打卡（用于重新打卡）
 */
function deleteMoodByDate(dateStr) {
  const data = app.getData();
  data.moods = (data.moods || []).filter(m => m.dateStr !== dateStr);
  app.saveData(data);
}

/** ==================== 互动留言 ==================== */

/**
 * 获取所有留言
 */
function getMessages() {
  const data = app.getData();
  return (data.messages || []).sort((a, b) => b.createTime - a.createTime);
}

/**
 * 新增留言
 */
function addMessage(msg) {
  const data = app.getData();
  if (!data.messages) data.messages = [];
  const newMsg = {
    id: generateId('msg'),
    content: msg.content || '',
    author: msg.author || '你',
    createTime: Date.now(),
    replies: []
  };
  data.messages.unshift(newMsg);
  app.saveData(data);
  return newMsg;
}

/**
 * 回复留言
 */
function replyMessage(msgId, reply) {
  const data = app.getData();
  const msg = (data.messages || []).find(m => m.id === msgId);
  if (!msg) return null;
  if (!msg.replies) msg.replies = [];
  msg.replies.push({
    id: generateId('reply'),
    content: reply.content || '',
    author: reply.author || 'TA',
    createTime: Date.now()
  });
  app.saveData(data);
  return msg;
}

/**
 * 删除留言
 */
function deleteMessage(msgId) {
  const data = app.getData();
  data.messages = (data.messages || []).filter(m => m.id !== msgId);
  app.saveData(data);
}

/** ==================== 数据导出导入 ==================== */

/**
 * 导出全部数据为JSON字符串
 */
function exportData() {
  const data = app.getData();
  return JSON.stringify(data, null, 2);
}

/**
 * 从JSON字符串导入数据（会完全覆盖当前数据）
 */
function importData(jsonStr) {
  try {
    const data = JSON.parse(jsonStr);
    if (!data.couple) return { success: false, msg: '数据格式无效：缺少情侣信息' };
    // 校验必要字段
    const required = ['couple', 'diaries', 'photos', 'anniversaries', 'moods', 'messages'];
    for (const key of required) {
      if (!(key in data)) data[key] = [];
    }
    app.saveData(data);
    return { success: true, msg: '导入成功！' };
  } catch (e) {
    return { success: false, msg: '数据格式错误：' + e.message };
  }
}

/** ==================== 工具函数 ==================== */

/**
 * 生成唯一ID
 */
function generateId(prefix) {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}_${random}`;
}

/**
 * 计算两个日期之间的天数差
 */
function daysBetween(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diff = d2.getTime() - d1.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/**
 * 格式化日期为友好显示
 */
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const Y = d.getFullYear();
  const M = d.getMonth() + 1;
  const D = d.getDate();
  const W = weekdays[d.getDay()];
  return `${Y}年${M}月${D}日 周${W}`;
}

/**
 * 格式化时间戳为日期时间
 */
function formatDateTime(timestamp) {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  const Y = d.getFullYear();
  const M = String(d.getMonth() + 1).padStart(2, '0');
  const D = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${Y}年${M}月${D}日 ${h}:${m}`;
}

/**
 * 显示Toast提示
 */
function showToast(msg, icon = 'none') {
  wx.showToast({
    title: msg,
    icon: icon,
    duration: 2000
  });
}

// 导出模块
module.exports = {
  // 情侣
  getCouple,
  saveCouple,
  // 日记
  getDiaries,
  getDiaryById,
  addDiary,
  updateDiary,
  deleteDiary,
  // 相册
  getPhotos,
  addPhoto,
  deletePhoto,
  // 纪念日
  getAnniversaries,
  addAnniversary,
  updateAnniversary,
  deleteAnniversary,
  // 心情
  getMoods,
  addMood,
  getTodayMood,
  deleteMoodByDate,
  // 留言
  getMessages,
  addMessage,
  replyMessage,
  deleteMessage,
  // 数据导入导出
  exportData,
  importData,
  // 工具
  daysBetween,
  formatDate,
  formatDateTime,
  generateId,
  showToast
};
