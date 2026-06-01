/**
 * 💕 日常随笔 - 详情页（云端版）
 */
const storage = require('../../../utils/storage');
const cloud = require('../../../utils/cloud');

Page({
  data: { diary: null },

  onLoad(options) {
    if (options.id) {
      const db = wx.cloud.database();
      db.collection('app_data').doc(options.id).get().then(res => {
        this.setData({ diary: res.data });
      }).catch(() => {
        storage.showToast('加载失败');
        wx.navigateBack();
      });
    }
  },

  editDiary() {
    if (!this.data.diary) return;
    wx.navigateTo({ url: `/pages/diary/edit/edit?id=${this.data.diary._id}` });
  },

  deleteDiary() {
    const diary = this.data.diary;
    if (!diary) return;
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除吗？😢',
      cancelText: '保留', confirmText: '删除', confirmColor: '#FF6B81',
      success: (res) => {
        if (res.confirm) {
          cloud.deleteRecord(diary._id).then(() => {
            storage.showToast('已删除', 'success');
            wx.navigateBack();
          });
        }
      }
    });
  },

  onShareAppMessage() {
    const d = this.data.diary;
    return { title: `💕 ${d?.title || '我们的日常'}`, path: `/pages/diary/detail/detail?id=${d?._id}` };
  }
});
