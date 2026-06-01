/**
 * 💕 恋爱日常记录 - 全局应用逻辑
 * 所有数据通过 wx.setStorageSync / wx.getStorageSync 持久化
 * 无需后端服务器，数据保存在用户手机本地
 */
const STORAGE_KEY = 'love_diary_data';

App({
  onLaunch() {
    // 初始化数据（如首次使用）
    const data = wx.getStorageSync(STORAGE_KEY);
    if (!data || !data.couple) {
      this.initDefaultData();
    }
  },

  /**
   * 初始化云开发（相册互通需要）
   * 用户需在开发者工具中开通云开发后，替换env ID
   */
  cloudInited: false,
  cloudEnv: 'min-script-d6gyz6rpk9e6999a0',

  initCloud() {
    if (this.cloudInited) return true;
    try {
      wx.cloud.init({ env: this.cloudEnv, traceUser: true });
      this.cloudInited = true;
      return true;
    } catch (e) {
      console.error('云开发初始化失败', e);
      return false;
    }
  },

  /**
   * 初始化默认数据
   */
  initDefaultData() {
    const defaultData = {
      couple: {
        name1: 'TA',
        name2: '你',
        avatar1: '',
        avatar2: '',
        startDate: this.getTodayStr(),
        nicknames: { me: '我', ta: 'TA' }
      },
      diaries: [],         // 日常随笔
      photos: [],          // 甜蜜相册
      anniversaries: [     // 纪念日（默认包含"在一起的日子"）
        {
          id: 'default_start',
          name: '💑 在一起的日子',
          date: this.getTodayStr(),
          isStart: true,
          remind: true
        }
      ],
      moods: [],           // 心情打卡
      messages: [],        // 互动留言
      appSettings: {
        bgImage: '',
        showLunar: false
      }
    };
    wx.setStorageSync(STORAGE_KEY, defaultData);
    return defaultData;
  },

  /**
   * 获取今天日期字符串 YYYY-MM-DD
   */
  getTodayStr() {
    const d = new Date();
    const Y = d.getFullYear();
    const M = String(d.getMonth() + 1).padStart(2, '0');
    const D = String(d.getDate()).padStart(2, '0');
    return `${Y}-${M}-${D}`;
  },

  /**
   * 获取全部数据
   */
  getData() {
    const data = wx.getStorageSync(STORAGE_KEY);
    if (!data || !data.couple) {
      return this.initDefaultData();
    }
    return data;
  },

  /**
   * 保存全部数据
   */
  saveData(data) {
    wx.setStorageSync(STORAGE_KEY, data);
  },

  /**
   * 全局存储键名（供各页面引用）
   */
  STORAGE_KEY
});
