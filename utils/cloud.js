/**
 * 💕 云端数据层 - 所有数据互通基础
 * 用云数据库 app_data 集合存储所有共享数据
 * type 字段区分数据类型：diary|photo|message|mood|anniversary
 */
const app = getApp();

let _db = null;
function db() {
  if (!_db) {
    app.initCloud();
    _db = wx.cloud.database();
  }
  return _db;
}

/** 获取当前真实姓名 */
function getRealAuthor() {
  try {
    const couple = require('./storage').getCouple();
    return couple.name2 || '你';
  } catch(e) { return '你'; }
}

/**
 * 格式化时间为显示字符串
 */
function fmtTime(date) {
  const Y = date.getFullYear();
  const M = String(date.getMonth()+1).padStart(2,'0');
  const D = String(date.getDate()).padStart(2,'0');
  const h = String(date.getHours()).padStart(2,'0');
  const m = String(date.getMinutes()).padStart(2,'0');
  return `${Y}-${M}-${D} ${h}:${m}`;
}

function fmtDate(date) {
  const Y = date.getFullYear();
  const M = String(date.getMonth()+1).padStart(2,'0');
  const D = String(date.getDate()).padStart(2,'0');
  return `${Y}年${M}月${D}日`;
}

/**
 * 添加一条记录到云端（自动带上作者名+时间字符串）
 */
function addRecord(type, data) {
  const now = new Date();
  return db().collection('app_data').add({
    data: {
      type,
      ...data,
      authorName: getRealAuthor(),
      createTime: db().serverDate(),
      createTimeStr: fmtTime(now),
      createDateStr: fmtDate(now)
    }
  });
}

function getRecords(type) {
  return db().collection('app_data')
    .where({ type })
    .orderBy('createTime', 'desc')
    .get()
    .then(res => res.data || []);
}

function updateRecord(id, data) {
  return db().collection('app_data').doc(id).update({ data });
}

function deleteRecord(id) {
  return db().collection('app_data').doc(id).remove();
}

/** 上传照片到云存储 */
function uploadPhoto(tempPath) {
  const ext = tempPath.match(/\.\w+$/)?.[0] || '.jpg';
  const cloudPath = `photos/${Date.now()}_${Math.random().toString(36).slice(2,8)}${ext}`;
  return wx.cloud.uploadFile({ cloudPath, filePath: tempPath })
    .then(res => res.fileID);
}

/** 获取照片临时链接（两人都能看） */
function getPhotoURLs(fileIDs) {
  if (!fileIDs || fileIDs.length === 0) return Promise.resolve({});
  return wx.cloud.getTempFileURL({ fileList: fileIDs })
    .then(res => {
      const map = {};
      (res.fileList || []).forEach(f => { map[f.fileID] = f.tempFileURL; });
      return map;
    })
    .catch(() => ({})); // 失败时返回空映射
}

function deletePhotoFile(fileID) {
  return wx.cloud.deleteFile({ fileList: [fileID] });
}

/** 估算云存储用量 */
function getStorageSummary() {
  return new Promise((resolve) => {
    db().collection('app_data').where({ type: 'photo' }).count()
      .then(res => {
        const count = res.total || 0;
        const usedGB = (count * 200) / (1024 * 1024);
        const freeGB = 1;
        const percent = Math.min(100, Math.round((usedGB / freeGB) * 100));
        resolve({
          used: usedGB,
          usedText: usedGB < 1 ? (usedGB * 1024).toFixed(0) + 'MB' : usedGB.toFixed(1) + 'GB',
          total: freeGB + 'GB', percent, count,
          remaining: freeGB - usedGB,
          remainingText: (freeGB - usedGB) < 1
            ? ((freeGB - usedGB) * 1024).toFixed(0) + 'MB'
            : (freeGB - usedGB).toFixed(1) + 'GB'
        });
      })
      .catch(() => resolve({ used:0, usedText:'0MB', total:'5GB', percent:0, count:0, remaining:5, remainingText:'5GB' }));
  });
}

module.exports = {
  addRecord, getRecords, updateRecord, deleteRecord,
  uploadPhoto, getPhotoURLs, deletePhotoFile, getStorageSummary,
  getRealAuthor
};
