# 你好，2027 · 岁序更新（跨年互动礼物页）

一个零框架、纯原生 HTML/CSS/JS 实现的 2027 跨年互动网页：包含红/蓝双主题切换、Canvas 星空烟花、3D 投影孔明灯、跨年广场自由漫游与 9 个互动小摊位，以及端到端时间锁加密拆信体验。

## 快速开始（纯前端演示模式）

仓库默认已开启 `mode: 'demo'` 纯前端离线演示模式，无需部署后端即可本地预览或直接托管到 GitHub Pages / Vercel：

```bash
# 任选一种本地静态服务器启动
python3 -m http.server 8080
# 或
npx serve .
```

打开浏览器访问 `http://localhost:8080` 即可体验。

> 如需测试倒计时锁屏效果，将 `config.js` 中的 `demoUnlocked` 改为 `false` 即可。

## 目录结构

```text
ny2027-gift/
├── index.html                  # 主页面骨架与 SVG 图标定义
├── config.js                   # 运行配置（默认纯前端演示模式）
├── config.example.js           # 配置模板
├── css/                        # 拆分后的 6 个样式模块
├── js/
│   ├── sky.js                  # 星空与烟花 Canvas 粒子引擎
│   ├── wish-lamp.js            # 3D 投影孔明灯
│   ├── winter-friends.js       # 角色绘制与行走动画
│   ├── river-plaza.js          # 跨年广场漫游、碰撞与小地图
│   ├── celebration.js          # 红包/转盘/盲盒/幸运签等 9 个小活动
│   ├── new-year-seal.js        # 时间锁校时与解封客户端 (/api/year/)
│   ├── post-office.js          # 端到端加密邮局客户端 (/api/mail/)
│   └── main.js                 # 主场景调度与交互逻辑
├── assets/
│   ├── images/                 # 去重后的 10 张 WebP 视觉素材
│   └── audio/                  # 2 段 MP3 背景音乐
└── scripts/
    └── bundle_singlefile.py    # 可选：一键重新打包为单文件 HTML
```

## 零知识时间锁加密架构（自托管模式）

如需启用真实的「到 2027 年零点自动解封 + 密码保护」功能，将 `config.js` 的 `mode` 改为 `'api'` 并填入你自己的 `apiOrigin`。

加密原理：
1. 分享链接中的随机 `seed` 仅存在于 URL `#gift=...` 片段中，不会发送给服务器。
2. 服务端仅保存密文 `parcel` 与对应的 32 字节服务端 `key`；在目标时间 `releaseAt` 之前拒绝返回 `key`（返回 HTTP `423`）。
3. 到达解封时间后，前端取回 `key`，结合 URL 中的 `seed`（以及可选的 60 万次 PBKDF2-SHA256 拆信口令）通过 HKDF-SHA256 派生出 AES-GCM-256 密钥并在浏览器本地解密。

后端需实现以下 4 个接口：
- `GET /api/year/clock` → `{ now, release, ready }`
- `POST /api/year/open`（body 为纯文本 `id`）→ 未到点返回 `423`；到点返回 `{ now, release, ready: true, id, key }`
- `POST /api/mail/check`（JSON `{ id }`）→ `{ ok: true, id, now, release, ready }`
- `POST /api/mail/fetch`（JSON `{ id }`）→ 未到点返回 `423`；到点返回 `{ id, now, release, ready: true, key, parcel }`

## 重新打包为单文件 HTML

如需像原版一样生成单个离线可分享的 HTML 文件，运行：

```bash
python3 scripts/bundle_singlefile.py
```

产物将输出至 `dist/ny2027.html`。

## 开源发布前提醒

1. 请将 `LICENSE` 中的版权归属人修改为原作者姓名或 GitHub ID。
2. 推送到公开仓库前，请确认 `assets/images/`（10 张 WebP）与 `assets/audio/`（2 段 MP3）的素材版权均允许公开发布；如音频或部分图片来自第三方版权库，请先替换为 CC0 / 自制素材。
