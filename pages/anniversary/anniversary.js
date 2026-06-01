/**
 * 💕 纪念日 - 云端互通版
 * 数据存云数据库 app_data（type=anniversary）
 * 两人共同管理纪念日
 */
const storage = require('../../utils/storage');
const util = require('../../utils/util');
const cloud = require('../../utils/cloud');

Page({
  data: {
    anniversaries: [],
    couple: {},
    daysTogether: 0,
    showAddModal: false,
    editingId: null,
    editName: '',
    editDate: '',
    isStartDate: false
  },

  onLoad() { this.loadData(); },
  onShow() { this.loadData(); },

  loadData() {
    const couple = storage.getCouple();
    const daysTogether = couple.startDate ? util.daysTogether(couple.startDate) : 0;
    this.setData({ couple, daysTogether });

    cloud.getRecords('anniversary').then(items => {
      const withCountdown = items.map(a => {
        const cd = util.countdown(a.date);
        return { ...a, countdown: cd };
      });
      this.setData({ anniversaries: withCountdown });
    });
  },

  openAdd() {
    this.setData({
      showAddModal: true, editingId: null,
      editName: '', editDate: '', isStartDate: false
    });
  },

  editStartAnniv() {
    this.setData({
      showAddModal: true, editingId: 'start_anniv',
      editName: '💑 在一起的日子',
      editDate: this.data.couple.startDate || '',
      isStartDate: true
    });
  },

  editItem(e) {
    const { id } = e.currentTarget.dataset;
    const item = this.data.anniversaries.find(a => a._id === id);
    if (!item) return;
    this.setData({
      showAddModal: true, editingId: id,
      editName: item.name, editDate: item.date,
      isStartDate: false
    });
  },

  stopPropagation() {},
  closeModal() { this.setData({ showAddModal: false }); },

  editAnnivName() {
    const that = this;
    wx.showModal({
      title: '📝 名称', content: that.data.editName || '',
      editable: true, placeholderText: '给纪念日起个名字',
      confirmText: '确定',
      success(res) {
        if (res.confirm && res.content !== undefined) {
          const name = res.content.trim();
          if (name) that.setData({ editName: name });
          else storage.showToast('名称不能为空～');
        }
      }
    });
  },

  onDateChange(e) { this.setData({ editDate: e.detail.value }); },

  saveAnniversary() {
    const { editingId, editName, editDate, isStartDate } = this.data;
    if (!editName.trim()) { storage.showToast('请输入名称～'); return; }
    if (!editDate) { storage.showToast('请选择日期～'); return; }

    if (isStartDate) {
      // 更新本地存储的日期
      storage.saveCouple({ startDate: editDate });
      storage.showToast('已更新 ✨', 'success');
      this.closeModal();
      this.loadData();
      return;
    }

    if (editingId) {
      cloud.updateRecord(editingId, { name: editName.trim(), date: editDate }).then(() => {
        storage.showToast('已更新 ✨', 'success');
        this.closeModal();
        this.loadData();
      });
    } else {
      cloud.addRecord('anniversary', { name: editName.trim(), date: editDate }).then(() => {
        storage.showToast('添加成功 🎉', 'success');
        this.closeModal();
        this.loadData();
      });
    }
  },

  deleteItem(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认删除', content: '确定要删除这个纪念日吗？',
      confirmText: '删除', confirmColor: '#FF6B81',
      success: (res) => {
        if (res.confirm) {
          cloud.deleteRecord(id).then(() => {
            storage.showToast('已删除', 'success');
            this.loadData();
          });
        }
      }
    });
  }
});
