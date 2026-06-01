/**
 * 💕 互动留言板 - 云端互通版
 * 数据存云数据库 app_data（type=message）
 * 两人都能看到、回复、互动
 */
const storage = require('../../utils/storage');
const cloud = require('../../utils/cloud');

Page({
  data: {
    messages: [],
    inputContent: '',
    replyTarget: null,
    replyContent: ''
  },

  onLoad() { this.loadMessages(); },
  onShow() { this.loadMessages(); },

  loadMessages() {
    cloud.getRecords('message').then(msgs => {
      this.setData({ messages: msgs });
    });
  },

  onInput(e) { this.setData({ inputContent: e.detail.value }); },

  submitMessage() {
    const { inputContent } = this.data;
    if (!inputContent.trim()) { storage.showToast('写点什么呢～'); return; }

    cloud.addRecord('message', { content: inputContent.trim() }).then(() => {
      storage.showToast('发布成功 💕', 'success');
      this.setData({ inputContent: '' });
      this.loadMessages();
    });
  },

  openReply(e) {
    this.setData({ replyTarget: e.currentTarget.dataset.id, replyContent: '' });
  },

  closeReply() { this.setData({ replyTarget: null, replyContent: '' }); },
  stopPropagation() {},

  onReplyInput(e) { this.setData({ replyContent: e.detail.value }); },

  submitReply() {
    const { replyTarget, replyContent } = this.data;
    if (!replyContent.trim()) { storage.showToast('写点回复吧～'); return; }

    // 获取当前记录并追加回复
    const db = wx.cloud.database();
    db.collection('app_data').doc(replyTarget).get().then(res => {
      const msg = res.data;
      const replies = msg.replies || [];
      replies.push({
        content: replyContent.trim(),
        authorName: cloud.getRealAuthor(),
        createTime: new Date().toISOString()
      });
      return db.collection('app_data').doc(replyTarget).update({ data: { replies } });
    }).then(() => {
      storage.showToast('回复成功 💬', 'success');
      this.setData({ replyTarget: null, replyContent: '' });
      this.loadMessages();
    });
  },

  deleteMessage(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '删除留言', content: '确定要删除吗？', confirmText: '删除', confirmColor: '#FF6B81',
      success: (res) => {
        if (res.confirm) {
          cloud.deleteRecord(id).then(() => {
            storage.showToast('已删除', 'success');
            this.loadMessages();
          });
        }
      }
    });
  }
});
