/**
 * 💕 个人/情侣设置页
 * 点击字段 → 弹窗修改（使用 wx.showModal editable，iOS 完美兼容）
 * 统一保存
 */
const storage = require('../../utils/storage');
const cloud = require('../../utils/cloud');

Page({
  data: {
    couple: {},
    storage: {},
    // 临时编辑缓存（点击字段时暂存，点保存时统一写入）
    pendingName1: '',
    pendingName2: '',
    pendingNicknameMe: '',
    pendingNicknameTa: '',
    pendingStartDate: ''
  },

  onLoad() {
    this.loadCoupleInfo();
    this.loadStorage();
  },

  onShow() {
    this.loadCoupleInfo();
    this.loadStorage();
  },

  loadCoupleInfo() {
    const couple = storage.getCouple();
    this.setData({
      couple,
      pendingName1: couple.name1 || 'TA',
      pendingName2: couple.name2 || '你',
      pendingNicknameMe: (couple.nicknames && couple.nicknames.me) || '我',
      pendingNicknameTa: (couple.nicknames && couple.nicknames.ta) || 'TA',
      pendingStartDate: couple.startDate || ''
    });
  },

  /**
   * 加载云存储用量
   */
  loadStorage() {
    cloud.getStorageSummary().then(summary => {
      this.setData({ storage: summary });
    });
  },

  /**
   * 上传头像
   */
  uploadAvatar(e) {
    const { target } = e.currentTarget.dataset;
    const that = this;

    wx.chooseImage({
      count: 1, sizeType: ['compressed'], sourceType: ['album', 'camera'],
      success: (res) => {
        const tempPath = res.tempFilePaths[0];
        if (!tempPath) return;
        wx.showLoading({ title: '处理中...' });

        // 读取为 base64
        const fs = wx.getFileSystemManager();
        try {
          const base64 = fs.readFileSync(tempPath, 'base64');
          const dataUrl = 'data:image/jpeg;base64,' + base64;

          // 保存到本地存储
          const couple = storage.getCouple();
          const update = {};
          update[target] = dataUrl;
          storage.saveCouple(update);

          wx.hideLoading();
          storage.showToast('头像已更新 ✅', 'success');
          that.loadCoupleInfo();
        } catch (e) {
          wx.hideLoading();
          storage.showToast('处理失败');
        }
      }
    });
  },

  /**
   * 编辑任意文本字段 - 使用微信原生弹窗输入（iOS完美支持）
   */
  editField(e) {
    const { field, title, value } = e.currentTarget.dataset;
    const that = this;

    wx.showModal({
      title: '✏️ ' + title,
      content: value,
      editable: true,
      placeholderText: '请输入' + title,
      confirmText: '确定',
      cancelText: '取消',
      success(res) {
        if (res.confirm && res.content !== undefined) {
          const newValue = res.content.trim();
          // 更新显示
          const update = {};
          const coupleUpdate = {};

          if (field === 'name1') {
            that.setData({ pendingName1: newValue || 'TA' });
            coupleUpdate.name1 = newValue || 'TA';
          } else if (field === 'name2') {
            that.setData({ pendingName2: newValue || '你' });
            coupleUpdate.name2 = newValue || '你';
          } else if (field === 'nicknameMe') {
            that.setData({ pendingNicknameMe: newValue || '我' });
            coupleUpdate.nicknames = {
              ...that.data.couple.nicknames,
              me: newValue || '我'
            };
          } else if (field === 'nicknameTa') {
            that.setData({ pendingNicknameTa: newValue || 'TA' });
            coupleUpdate.nicknames = {
              ...that.data.couple.nicknames,
              ta: newValue || 'TA'
            };
          }

          // 立即更新显示的 couple 对象（让用户立刻看到变化）
          const newCouple = { ...that.data.couple, ...coupleUpdate };
          if (coupleUpdate.nicknames) {
            newCouple.nicknames = { ...that.data.couple.nicknames, ...coupleUpdate.nicknames };
          }
          that.setData({ couple: newCouple });
        }
      }
    });
  },

  /**
   * 编辑日期
   */
  editDate() {
    const that = this;
    wx.showModal({
      title: '💑 在一起的日子',
      content: that.data.pendingStartDate || '',
      editable: true,
      placeholderText: '格式：YYYY-MM-DD',
      confirmText: '确定',
      cancelText: '取消',
      success(res) {
        if (res.confirm && res.content) {
          const dateStr = res.content.trim();
          // 简单校验日期格式
          if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
            that.setData({
              pendingStartDate: dateStr,
              couple: { ...that.data.couple, startDate: dateStr }
            });
            storage.showToast('日期已更新');
          } else {
            storage.showToast('日期格式不正确，请用 YYYY-MM-DD');
          }
        }
      }
    });
  },

  /**
   * 保存所有修改
   */
  saveAllSettings() {
    const { pendingName1, pendingName2, pendingNicknameMe, pendingNicknameTa, pendingStartDate } = this.data;

    storage.saveCouple({
      name1: pendingName1,
      name2: pendingName2,
      startDate: pendingStartDate,
      nicknames: {
        me: pendingNicknameMe || '我',
        ta: pendingNicknameTa || 'TA'
      }
    });

    // 同步"在一起的日子"纪念日
    const anniversaries = storage.getAnniversaries();
    const startAnniv = anniversaries.find(a => a.isStart);
    if (startAnniv) {
      storage.updateAnniversary(startAnniv.id, { date: pendingStartDate });
    } else if (pendingStartDate) {
      storage.addAnniversary({
        name: '💑 在一起的日子',
        date: pendingStartDate,
        isStart: true
      });
    }

    storage.showToast('保存成功 💕', 'success');
    this.loadCoupleInfo();
  },

  /** ==================== 数据导入导出（保持不变） ==================== */

  onExportData() {
    const jsonStr = storage.exportData();
    wx.setClipboardData({
      data: jsonStr,
      success: () => {
        storage.showToast('已复制到剪贴板 ✅');
        this.setData({ exportData: jsonStr });
        wx.showModal({
          title: '📤 导出成功',
          content: '数据已复制到剪贴板。请发送给TA，TA在导入页面粘贴即可同步数据。',
          confirmText: '知道了',
          showCancel: false
        });
      },
      fail: () => { storage.showToast('导出失败，请重试'); }
    });
  },

  onExportToFile() {
    const jsonStr = storage.exportData();
    const fs = wx.getFileSystemManager();
    const filePath = `${wx.env.USER_DATA_PATH}/love-diary-backup.json`;
    try {
      fs.writeFileSync(filePath, jsonStr, 'utf8');
      wx.shareFileMessage({
        filePath,
        fileName: '恋爱日记备份.json',
        success: () => { storage.showToast('分享成功 ✅'); },
        fail: () => { this.onExportData(); }
      });
    } catch (e) {
      this.onExportData();
    }
  },

  openImport() {
    this.setData({ showImportModal: true, importText: '' });
  },

  onImportInput(e) {
    this.setData({ importText: e.detail.value });
  },

  onImportFromFile() {
    const that = this;
    wx.chooseMessageFile({
      count: 1, type: 'file',
      success(res) {
        const file = res.tempFiles[0];
        if (!file) return;
        const fs = wx.getFileSystemManager();
        try {
          const content = fs.readFileSync(file.path, 'utf8');
          that.processImport(content);
        } catch (e) { storage.showToast('读取文件失败：' + e.message); }
      }
    });
  },

  onImportFromClipboard() {
    const that = this;
    wx.getClipboardData({
      success(res) {
        if (!res.data) { storage.showToast('剪贴板为空'); return; }
        that.processImport(res.data);
      },
      fail() { storage.showToast('读取剪贴板失败'); }
    });
  },

  submitImport() {
    this.processImport(this.data.importText);
  },

  processImport(jsonStr) {
    if (!jsonStr || jsonStr.trim() === '') { storage.showToast('数据为空'); return; }
    const result = storage.importData(jsonStr);
    if (result.success) {
      storage.showToast('导入成功 🎉', 'success');
      this.setData({ showImportModal: false, importText: '' });
      this.loadCoupleInfo();
    } else {
      storage.showToast(result.msg);
    }
  },

  closeImportModal() {
    this.setData({ showImportModal: false, importText: '' });
  },

  stopPropagation() {},

  clearAllData() {
    wx.showModal({
      title: '⚠️ 清除数据',
      content: '确定要清除所有数据吗？此操作不可恢复！',
      confirmText: '确认清除',
      confirmColor: '#e74c3c',
      success: (res) => {
        if (res.confirm) {
          wx.showModal({
            title: '再次确认',
            content: '真的真的要清除所有回忆吗？😢',
            confirmText: '忍痛清除',
            confirmColor: '#e74c3c',
            cancelText: '保留',
            success: (res2) => {
              if (res2.confirm) {
                const app = getApp();
                app.initDefaultData();
                storage.showToast('已清除');
                this.loadCoupleInfo();
              }
            }
          });
        }
      }
    });
  }
});
