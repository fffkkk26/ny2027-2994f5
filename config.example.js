// 项目运行配置：默认启用纯前端离线演示模式（无需后端，可直接部署到 GitHub Pages）
window.NY2027_CONFIG = {
  // 'demo'：纯前端离线演示模式；'api'：连接自托管后端时间锁与加密邮局接口
  mode: 'demo',

  // 跨年倒计时与解封目标时间（ISO 8601）
  releaseAt: '2027-01-01T00:00:00+08:00',

  // 仅 demo 模式生效：true 可立即拆开示例信封体验完整流程；false 则显示倒计时锁屏
  demoUnlocked: true,

  // 仅 api 模式生效：自托管后端域名（例如 'https://your-worker.workers.dev'）
  apiOrigin: '',

  // 可选：旧版链接兼容域名，留空则不启用
  legacyOrigin: '',

  // 可选：公开访问页面地址，留空默认使用当前页面 URL
  siteUrl: '',

  // 可选：允许导入信件链接的额外白名单地址
  allowedOrigins: [],

  // demo 模式下的默认示例信件内容
  demoLetter: {
    to: '远方的朋友',
    from: '2027 跨年广场',
    body: '这一年，辛苦啦。\n\n愿你有奔赴山海的勇气，也有享受平凡的从容。\n新年快乐，万事胜意！'
  }
};
