/**
 * 💕 日常随笔 - 编辑页（云端互通版）
 * 保存到云数据库 app_data（type=diary）
 * 使用真实姓名，双方都能看到
 */
const storage = require('../../../utils/storage');
const util = require('../../../utils/util');
const cloud = require('../../../utils/cloud');

// 格式化时间戳为完整日期时间字符串（用于云存储）
function formatServerTime(date) {
  const Y = date.getFullYear();
  const M = String(date.getMonth()+1).padStart(2,'0');
  const D = String(date.getDate()).padStart(2,'0');
  const h = String(date.getHours()).padStart(2,'0');
  const m = String(date.getMinutes()).padStart(2,'0');
  return `${Y}-${M}-${D} ${h}:${m}`;
}

Page({
  data: {
    isEdit: false,
    diaryId: '',
    title: '',
    content: '',
    mood: '💕',
    moodList: util.getMoodList(),
    showMoodPicker: false,
    saving: false
  },

  onLoad(options) {
    if (options.id) {
      // 编辑模式：从云端加载
      const db = wx.cloud.database();
      db.collection('app_data').doc(options.id).get().then(res => {
        const d = res.data || {};
        this.setData({
          isEdit: true,
          diaryId: options.id,
          title: d.title || '',
          content: d.content || '',
          mood: d.mood || '💕'
        });
      }).catch(() => {
        storage.showToast('加载失败');
      });
    }
  },

  editTitle() {
    const that = this;
    wx.showModal({
      title: '📝 标题', content: that.data.title || '',
      editable: true, placeholderText: '给这篇随笔取个标题吧 ✨',
      confirmText: '确定',
      success(res) {
        if (res.confirm && res.content !== undefined) {
          that.setData({ title: res.content });
        }
      }
    });
  },

  onContentInput(e) { this.setData({ content: e.detail.value }); },

  openMoodPicker() { this.setData({ showMoodPicker: true }); },
  closeMoodPicker() { this.setData({ showMoodPicker: false }); },
  stopPropagation() {},

  selectMood(e) {
    const { emoji } = e.currentTarget.dataset;
    this.setData({ mood: emoji, showMoodPicker: false });
  },

  saveDiary() {
    const { title, content, mood, isEdit, diaryId } = this.data;
    if (!title.trim() && !content.trim()) {
      storage.showToast('写点什么再保存吧～');
      return;
    }

    this.setData({ saving: true });
    const now = formatServerTime(new Date());

    if (isEdit && diaryId) {
      cloud.updateRecord(diaryId, { title, content, mood, updateTime: now }).then(() => {
        storage.showToast('已更新 ✨', 'success');
        setTimeout(() => wx.navigateBack(), 500);
      }).catch(() => {
        storage.showToast('保存失败');
        this.setData({ saving: false });
      });
    } else {
      cloud.addRecord('diary', { title, content, mood, createTimeStr: now }).then(() => {
        storage.showToast('保存成功 💕', 'success');
        setTimeout(() => wx.navigateBack(), 500);
      }).catch(() => {
        storage.showToast('保存失败');
        this.setData({ saving: false });
      });
    }
  }
});
