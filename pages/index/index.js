/**
 * 💕 首页 - 数据总览 + 快捷入口
 * 展示恋爱数据概览、浪漫文案、快捷功能入口
 */
const storage = require('../../utils/storage');
const util = require('../../utils/util');

Page({
  data: {
    couple: {},           // 情侣信息
    daysTogether: 0,      // 在一起天数
    quote: '',            // 今日浪漫文案
    stats: {              // 数据统计
      diaries: 0,
      photos: 0,
      anniversaries: 0,
      moods: 0,
      messages: 0
    },
    todayMood: null,      // 今日心情
    upcomingAnniv: null,  // 即将到来的纪念日
    recentDiary: null,    // 最近一条随笔
    recentPhoto: null,    // 最近一张照片
    quickEntries: [       // 快捷入口
      { icon: '📝', title: '写日记', page: '/pages/diary/edit/edit' },
      { icon: '📸', title: '上传照片', page: '/pages/album/album' },
      { icon: '😊', title: '心情打卡', page: '/pages/mood/mood' },
      { icon: '💬', title: '留言板', page: '/pages/board/board' }
    ]
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  /**
   * 加载全部首页数据
   */
  loadData() {
    const couple = storage.getCouple();
    const diaries = storage.getDiaries();
    const photos = storage.getPhotos();
    const anniversaries = storage.getAnniversaries();
    const moods = storage.getMoods();
    const messages = storage.getMessages();

    // 计算在一起天数
    const daysTogether = util.daysTogether(couple.startDate);

    // 获取随机浪漫文案
    const quote = util.getRandomQuote();

    // 统计数据
    const stats = {
      diaries: diaries.length,
      photos: photos.length,
      anniversaries: anniversaries.length,
      moods: moods.length,
      messages: messages.length
    };

    // 今日心情
    const todayMood = storage.getTodayMood();

    // 最近一篇随笔
    const recentDiary = diaries.length > 0 ? diaries[0] : null;

    // 最近一张照片
    const recentPhoto = photos.length > 0 ? photos[0] : null;

    // 即将到来的纪念日
    const upcomingAnniv = this.calcUpcomingAnniversary(anniversaries);

    this.setData({
      couple,
      daysTogether,
      quote,
      stats,
      todayMood,
      recentDiary,
      recentPhoto,
      upcomingAnniv
    });
  },

  /**
   * 计算最近的纪念日
   */
  calcUpcomingAnniversary(anniversaries) {
    if (!anniversaries || anniversaries.length === 0) return null;

    let nearest = null;
    let nearestDays = Infinity;

    anniversaries.forEach(anniv => {
      const result = util.countdown(anniv.date);
      // 如果是未来或将来的纪念日，计算下一次到来的天数
      if (!result.isPast) {
        if (result.days < nearestDays) {
          nearestDays = result.days;
          nearest = { ...anniv, countdown: result };
        }
      } else if (anniv.isStart) {
        // "在一起的日子"始终显示已过天数
        const days = util.daysTogether(anniv.date);
        nearest = {
          ...anniv,
          countdown: { days, isPast: true, desc: `第 ${days} 天 ❤️` }
        };
      }
    });

    // 如果没有即将到来的纪念日，选最近的过去纪念日
    if (!nearest && anniversaries.length > 0) {
      const sorted = [...anniversaries].sort((a, b) => {
        return Math.abs(new Date(b.date) - new Date()) - Math.abs(new Date(a.date) - new Date());
      });
      const last = sorted[0];
      const result = util.countdown(last.date);
      nearest = { ...last, countdown: result };
    }

    return nearest;
  },

  /**
   * 快捷导航
   */
  navigateTo(e) {
    const { page } = e.currentTarget.dataset;
    if (!page) return;
    // tab页用 switchTab，其他用 navigateTo
    const tabPages = ['/pages/index/index', '/pages/diary/diary', '/pages/album/album', '/pages/anniversary/anniversary', '/pages/profile/profile'];
    if (tabPages.includes(page)) {
      wx.switchTab({ url: page });
    } else {
      wx.navigateTo({ url: page });
    }
  },

  /**
   * 查看全部记录
   */
  viewAllDiaries() {
    wx.switchTab({ url: '/pages/diary/diary' });
  },

  /**
   * 查看全部照片
   */
  viewAllPhotos() {
    wx.switchTab({ url: '/pages/album/album' });
  },

  /**
   * 跳转到个人设置
   */
  goToProfile() {
    wx.switchTab({ url: '/pages/profile/profile' });
  }
});
