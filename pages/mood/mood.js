/**
 * 💕 心情打卡 - 云端互通版
 * 数据存云数据库 app_data（type=mood）
 * 两人都能看到对方每天的心情
 */
const storage = require('../../utils/storage');
const util = require('../../utils/util');
const cloud = require('../../utils/cloud');

Page({
  data: {
    todayMood: null,
    moodHistory: [],
    moodList: util.getMoodList(),
    selectedMood: null,
    note: '',
    showNoteInput: false
  },

  onLoad() { this.loadMoods(); },
  onShow() { this.loadMoods(); },

  loadMoods() {
    const today = getApp().getTodayStr();
    cloud.getRecords('mood').then(moods => {
      const todayMood = moods.find(m => m.dateStr === today) || null;
      this.setData({ todayMood, moodHistory: moods.slice(0, 30) });
    });
  },

  selectMood(e) {
    const { emoji } = e.currentTarget.dataset;
    this.setData({ selectedMood: emoji, showNoteInput: true, note: '' });
  },

  onNoteInput(e) { this.setData({ note: e.detail.value }); },
  closeNoteInput() { this.setData({ showNoteInput: false, selectedMood: null }); },
  stopPropagation() {},

  submitMood() {
    const { selectedMood, note } = this.data;
    if (!selectedMood) { storage.showToast('请选择一个心情～'); return; }

    const today = getApp().getTodayStr();
    cloud.addRecord('mood', {
      emoji: selectedMood,
      note: note.trim(),
      dateStr: today
    }).then(() => {
      storage.showToast('打卡成功 💕', 'success');
      this.setData({ showNoteInput: false, selectedMood: null, note: '' });
      this.loadMoods();
    });
  },

  deleteTodayMood() {
    const today = getApp().getTodayStr();
    wx.showModal({
      title: '删除打卡', content: '确定要删除今天的心情吗？', confirmText: '删除', confirmColor: '#FF6B81',
      success: (res) => {
        if (res.confirm) {
          // 找到今天的打卡记录ID并删除
          cloud.getRecords('mood').then(moods => {
            const todayRecord = moods.find(m => m.dateStr === today);
            if (todayRecord) {
              cloud.deleteRecord(todayRecord._id).then(() => {
                storage.showToast('已删除');
                this.loadMoods();
              });
            }
          });
        }
      }
    });
  }
});
