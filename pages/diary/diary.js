/**
 * 💕 日常随笔 - 云端互通版
 * 数据存云数据库 app_data（type=diary），两人互相可见
 */
const storage = require('../../utils/storage');
const cloud = require('../../utils/cloud');

Page({
  data: {
    diaries: [],
    loading: true,
    deleteTargetId: null,
    showDeleteConfirm: false
  },

  onLoad() { this.loadDiaries(); },
  onShow() { this.loadDiaries(); },
  onPullDownRefresh() { this.loadDiaries().then(() => wx.stopPullDownRefresh()); },

  loadDiaries() {
    return cloud.getRecords('diary').then(diaries => {
      this.setData({ diaries, loading: false });
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  goToEdit() {
    wx.navigateTo({ url: '/pages/diary/edit/edit' });
  },

  goToDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/diary/detail/detail?id=${id}` });
  },

  confirmDelete(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({ showDeleteConfirm: true, deleteTargetId: id });
  },

  cancelDelete() {
    this.setData({ showDeleteConfirm: false, deleteTargetId: null });
  },

  stopPropagation() {},

  doDelete() {
    const { deleteTargetId } = this.data;
    if (!deleteTargetId) return;
    cloud.deleteRecord(deleteTargetId).then(() => {
      storage.showToast('已删除', 'success');
      this.setData({ showDeleteConfirm: false, deleteTargetId: null });
      this.loadDiaries();
    }).catch(() => {
      storage.showToast('删除失败');
    });
  }
});
