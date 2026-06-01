/**
 * 💕 甜蜜相册 - 云端互通版
 * 照片以base64存云数据库 app_data（type=photo）
 * 双方都能读取，彻底解决存储权限问题
 */
const storage = require('../../utils/storage');
const cloud = require('../../utils/cloud');

Page({
  data: { timeline: [], loading: true, errorMsg: '' },

  onLoad() { this.loadPhotos(); },
  onShow() { this.loadPhotos(); },

  loadPhotos() {
    this.setData({ loading: true, errorMsg: '' });
    cloud.getRecords('photo').then(photos => {
      // 按日期分组
      const groups = {};
      photos.forEach(p => {
        const key = p.createDateStr || '未知日期';
        if (!groups[key]) groups[key] = { date: key, items: [] };
        groups[key].items.push(p);
      });
      const timeline = Object.values(groups).sort((a,b) => b.date.localeCompare(a.date));
      this.setData({ timeline, loading: false });
    }).catch(err => {
      console.error('加载照片失败', err);
      this.setData({ loading: false, errorMsg: '加载失败，请检查云开发' });
    });
  },

  uploadPhoto() {
    wx.chooseImage({
      count: 1, sizeType: ['compressed'], sourceType: ['album', 'camera'],
      success: (res) => {
        const tempPath = res.tempFilePaths[0];
        if (!tempPath) return;
        wx.showLoading({ title: '处理中...' });

        // 读取为base64，直接存数据库（双方都能看）
        const fs = wx.getFileSystemManager();
        try {
          const base64 = fs.readFileSync(tempPath, 'base64');
          const imageData = 'data:image/jpeg;base64,' + base64;

          cloud.addRecord('photo', { imageData, desc: '' }).then(() => {
            wx.hideLoading();
            storage.showToast('上传成功 📸', 'success');
            this.loadPhotos();
          }).catch(err => {
            wx.hideLoading();
            storage.showToast('上传失败');
            console.error(err);
          });
        } catch (e) {
          wx.hideLoading();
          storage.showToast('图片处理失败');
        }
      }
    });
  },

  previewPhoto(e) {
    const { url } = e.currentTarget.dataset;
    const allPhotos = this.data.timeline.flatMap(g => g.items);
    wx.previewImage({
      current: url,
      urls: allPhotos.map(p => p.imageData)
    });
  },

  deletePhoto(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '删除照片', content: '确定删除？双方都会看不到。',
      confirmText: '删除', confirmColor: '#FF6B81',
      success: (res) => {
        if (!res.confirm) return;
        wx.showLoading({ title: '删除中...' });
        cloud.deleteRecord(id).then(() => {
          wx.hideLoading();
          storage.showToast('已删除', 'success');
          this.loadPhotos();
        });
      }
    });
  }
});
