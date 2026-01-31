# Cool Music Vue - 项目状态文档

## 项目概述

**项目名称**: Cool Music Vue  
**项目类型**: H5 音乐播放 Web 应用  
**开发时间**: 2026年1月  
**当前版本**: v0.1.0  
**状态**: 核心功能已完成，可正常运行

### 项目简介

基于 Vue 3 + TypeScript 开发的网易云音乐客户端，采用 Apple Music 风格设计，支持玻璃拟态效果、流畅动画和渐变配色。应用接入网易云音乐 API (NeteaseCloudMusicApi) 提供完整的音乐播放体验。

---

## 技术栈

### 前端框架
- **Vue 3** - 渐进式 JavaScript 框架
- **TypeScript** - 类型安全的 JavaScript 超集
- **Vite** - 新一代前端构建工具

### 状态管理
- **Pinia** - Vue 3 官方推荐的状态管理库

### 路由
- **Vue Router 4** - Vue.js 官方路由

### UI 组件
- **Element Plus Icons** - 图标库（仅使用图标）

### 样式
- **SCSS** - CSS 预处理器，支持嵌套样式

### 第三方库
- **qrcode** - 二维码生成库（用于登录功能）
- **NeteaseCloudMusicApi** - 网易云音乐 API 后端服务

---

## 项目结构

```
cool_music_vue/
├── docs/
│   ├── api.md           # API 接口文档和使用规划
│   └── project.md       # 项目状态文档（本文件）
├── src/
│   ├── components/      # 公共组件
│   │   └── MiniPlayer.vue           # 迷你播放器
│   ├── router/
│   │   └── index.ts      # 路由配置
│   ├── services/
│   │   └── musicApi.ts   # 音乐 API 封装
│   ├── stores/
│   │   ├── player.ts     # 播放器状态管理
│   │   └── user.ts       # 用户状态管理
│   ├── types/
│   │   └── music.ts      # TypeScript 类型定义
│   ├── views/           # 页面组件
│   │   ├── HomeView.vue          # 首页（推荐）
│   │   ├── SearchView.vue        # 搜索页
│   │   ├── PlayerView.vue        # 播放器页面
│   │   ├── PlaylistView.vue      # 歌单详情页
│   │   ├── LoginView.vue         # 登录页（二维码登录）
│   │   ├── UserProfileView.vue   # 个人中心页
│   │   ├── RankingView.vue       # 排行榜页
│   │   ├── ArtistView.vue        # 歌手页
│   │   └── AlbumView.vue         # 专辑页
│   ├── App.vue           # 根组件
│   └── main.ts           # 应用入口
├── package.json          # 项目依赖
├── tsconfig.json         # TypeScript 配置
├── vite.config.ts        # Vite 配置
└── AGENTS.md             # 项目上下文和开发指南
```

---

## 已实现功能

### 核心播放功能 ✅
- [x] 音乐播放控制（播放/暂停）
- [x] 进度条拖拽
- [x] 上一首/下一首
- [x] 歌词显示和自动滚动
- [x] 播放进度实时更新
- [x] URL 过期自动重载
- [x] 播放列表管理
- [x] 单曲播放
- [x] 播放整张专辑/歌单

### 页面功能 ✅

#### 1. 首页 (HomeView)
- [x] 推荐歌单展示（卡片式布局）
- [x] 推荐歌曲列表
- [x] 新歌速递
- [x] 歌单封面点击跳转
- [x] 歌曲点击播放
- [x] Apple 风格玻璃拟态设计

#### 2. 搜索页 (SearchView)
- [x] 实时搜索
- [x] 歌曲/歌手分类标签
- [x] 搜索结果展示
- [x] 点击跳转播放/查看详情

#### 3. 播放器页 (PlayerView)
- [x] 大封面/歌词切换
- [x] 歌词解析和显示
- [x] 进度条和时间显示
- [x] 播放控制按钮
- [x] 歌曲信息显示
- [x] 歌词滚动高亮

#### 4. 歌单详情 (PlaylistView)
- [x] 歌单封面和信息
- [x] 歌单歌曲列表
- [x] 播放全部功能
- [x] 单首歌曲播放
- [x] 歌歌数统计显示

#### 5. 登录页 (LoginView)
- [x] 二维码登录
- [x] 登录状态轮询
- [x] 登录成功跳转
- [x] Cookie 保存
- [x] 手机号登录（预留）

#### 6. 个人中心 (UserProfileView)
- [x] 用户信息展示（头像、昵称、签名）
- [x] 用户统计数据（歌单、关注、粉丝）
- [x] 用户歌单列表
- [x] 歌单点击跳转
- [x] 退出登录功能

#### 7. 排行榜 (RankingView)
- [x] 所有排行榜列表
- [x] 排行序号显示
- [x] 播放次数格式化
- [x] 点击跳转歌单

#### 8. 歌手页 (ArtistView)
- [x] 歌手封面和信息
- [x] 歌手简介
- [x] 热门歌曲列表
- [x] 专辑列表
- [x] 歌曲/专辑切换标签
- [x] 歌手统计（歌曲、专辑、MV数）

#### 9. 专辑页 (AlbumView)
- [x] 专辑封面和信息
- [x] 歌手信息（可点击）
- [x] 发布日期
- [x] 歌曲列表
- [x] 播放全部功能

### 组件功能 ✅

#### MiniPlayer (迷你播放器)
- [x] 底部固定显示
- [x] 歌曲封面和信息
- [x] 播放/暂停控制
- [x] 进度条
- [x] 点击跳转完整播放器
- [x] 自动隐藏（在播放器页/登录页）

#### App (根组件)
- [x] 全局 Header（首页、搜索、排行榜）
- [x] 导航功能
- [x] 用户登录状态显示
- [x] 音频元素管理
- [x] 页面过渡动画

### API 接口 ✅

#### 已实现接口 (19/38)
| 接口名称 | 端点 | 用途 |
|---------|------|------|
| 推荐歌单 | `/personalized` | 获取个性化推荐 |
| 歌单详情 | `/playlist/detail` | 获取歌单歌曲 |
| 搜索歌曲 | `/search` | 搜索歌曲/歌手 |
| 推荐歌曲 | `/recommend/songs` | 每日推荐 |
| 新歌速递 | `/top/song` | 新歌榜单 |
| 歌词 | `/lyric` | 获取歌词 |
| 歌曲下载URL | `/song/download/url` | 获取播放链接 |
| 二维码Key | `/login/qr/key` | 获取登录key |
| 检查二维码 | `/login/qr/check` | 轮询扫码状态 |
| 保存登录 | - | 客户端保存cookie |
| 登录状态 | `/login/status` | 检查登录 |
| 退出登录 | `/logout` | 退出登录 |
| 用户详情 | `/user/detail` | 获取用户信息 |
| 用户歌单 | `/user/playlist` | 获取用户歌单 |
| 排行榜 | `/toplist` | 获取榜单 |
| 歌手详情 | `/artist/detail` | 获取歌手信息 |
| 歌手专辑 | `/artist/album` | 获取歌手专辑 |
| 歌手歌曲 | `/artist/songs` | 获取歌手歌曲 |
| 专辑详情 | `/album` | 获取专辑信息 |
| 喜欢歌曲 | `/like` | 喜欢/取消 |
| 喜欢列表 | `/likelist` | 获取喜欢歌曲 |

### 状态管理 ✅

#### Player Store (src/stores/player.ts)
```typescript
- currentSong: 当前播放歌曲
- isPlaying: 播放状态
- currentTime: 当前播放时间
- duration: 歌曲总时长
- playlist: 播放列表
- currentIndex: 当前索引
- hasError: 是否有错误
- errorMessage: 错误信息
- urlReloading: URL重载状态
```

**方法:**
- `play()` / `pause()` - 播放控制
- `playSong(song)` - 播放单首歌曲
- `playNext()` / `playPrev()` - 切歌
- `setSong(song, list, index)` - 设置歌曲
- `setPlaylist(list)` - 设置播放列表
- `updateTime(time)` / `updateDuration(time)` - 更新时间
- `reloadSongUrl()` - 重载过期的URL
- `setError(msg)` / `clearError()` - 错误处理

#### User Store (src/stores/user.ts)
```typescript
- profile: 用户信息
- playlists: 用户歌单
- loading: 加载状态
- isLoggedIn: 登录状态（computed）
```

**方法:**
- `checkLoginStatus()` - 检查登录状态
- `fetchUserPlaylists()` - 获取用户歌单
- `logout()` - 退出登录

---

## 待实现功能

### Phase 1: 增强功能 🟡

#### 1. 歌曲详情页 (SongDetailView)
- [ ] 显示歌曲详细信息
- [ ] 显示相似歌曲推荐
- [ ] 显示歌曲评论
- [ ] 喜欢/取消喜欢按钮
- [ ] 分享功能
- [ ] 相关歌手/专辑跳转

#### 2. 首页 Banner
- [ ] 轮播图组件
- [ ] 获取 Banner 数据 (`/banner`)
- [ ] 自动播放/手动切换
- [ ] 点击跳转

#### 3. 播放历史
- [ ] 保存播放历史
- [ ] 显示最近播放列表
- [ ] 快速再次播放

### Phase 2: 互动功能 🟢

#### 4. 评论系统
- [ ] 歌曲评论展示
- [ ] 评论分页加载
- [ ] 发布评论（需要登录）
- [ ] 评论点赞
- [ ] 专辑/歌单评论

#### 5. MV 功能
- [ ] MV 列表页
- [ ] MV 详情页
- [ ] MV 播放器
- [ ] MV 评论
- [ ] 相关 MV 推荐

#### 6. 个人中心增强
- [ ] 编辑个人资料
- [ ] 修改头像
- [ ] 创建歌单
- [ ] 管理收藏
- [ ] 听歌排行展示

### Phase 3: 优化功能 🔵

#### 7. 用户体验优化
- [ ] 播放列表展开/收起
- [ ] 批量选择歌曲
- [ ] 收藏歌单
- [ ] 分享功能
- [ ] 下载功能（如支持）

#### 8. 性能优化
- [ ] 图片懒加载
- [ ] 虚拟滚动（长列表）
- [ ] 缓存策略优化
- [ ] 离线播放支持

---

## 路由配置

| 路由 | 组件 | 说明 | 权限 |
|------|------|------|------|
| `/` | HomeView | 首页 | 公开 |
| `/search` | SearchView | 搜索页 | 公开 |
| `/player/:id` | PlayerView | 播放器页 | 公开 |
| `/playlist/:id` | PlaylistView | 歌单详情 | 公开 |
| `/login` | LoginView | 登录页 | 公开 |
| `/profile` | UserProfileView | 个人中心 | 需登录 |
| `/ranking` | RankingView | 排行榜 | 公开 |
| `/artist/:id` | ArtistView | 歌手页 | 公开 |
| `/album/:id` | AlbumView | 专辑页 | 公开 |

---

## 数据流图

### 播放流程
```
用户点击播放
  ↓
PlayerStore.playSong(song)
  ↓
musicApi.getSongUrl(songId) → 获取播放链接
  ↓
setSong(song) → 更新当前歌曲
  ↓
isPlaying = true
  ↓
App.vue 监听 isPlaying → audio.play()
  ↓
更新 currentTime, duration
  ↓
更新进度条和歌词
```

### 登录流程
```
/LoginView
  ↓
musicApi.getQrKey() → 获取 unikey
  ↓
生成二维码
  ↓
轮询 checkQrStatus(unikey)
  ↓
扫码成功(code: 803) → 获取 cookie
  ↓
saveLoginToken() → 保存到 localStorage
  ↓
checkLoginStatus() → 获取用户信息
  ↓
更新 UserStore
  ↓
显示用户头像和信息
```

---

## 已知问题和限制

### 1. 音频播放限制 ⚠️
**问题**: 部分歌曲无法获取播放链接
**原因**: 网易云音乐 API 要求登录或 VIP 账号
**影响**: 播放时会显示错误消息
**解决方案**: 
- 实现完整的登录功能
- 过滤无法播放的歌曲
- 添加降级处理（试听片段）

### 2. 登录限制 ⚠️
**问题**: 手机号登录存在安全风险
**影响**: 手机号密码登录可能被拦截
**解决方案**: 使用二维码登录方式

### 3. 图片加载 🔵
**问题**: 部分歌曲封面可能加载失败
**处理**: 使用 Picsum 随机图片作为 fallback
**优化**: 添加图片懒加载和错误处理

### 4. 歌词显示 🔵
**问题**: 部分歌曲没有歌词
**处理**: 显示"暂无歌词"占位信息

### 5. API 稳定性 🟡
**问题**: 依赖外部 API 服务
**影响**: API 服务不可用时功能受影响
**解决方案**: 
- 添加错误处理
- 实现降级策略
- 考虑本地缓存

---

## 开发指南

### 环境要求
- Node.js >= 16
- npm >= 8
- Git

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```
访问: http://localhost:5173

### API 服务
项目依赖网易云音乐 API 服务端口 4000

启动 API 服务（需要独立运行）:
```bash
# 1. 克隆仓库
git clone https://github.com/Binaryify/NeteaseCloudMusicApi.git
cd NeteaseCloudMusicApi

# 2. 安装依赖
npm install

# 3. 启动服务
npm start
```

### 类型检查
```bash
npm run type-check
```

### 构建生产版本
```bash
npm run build
```

### 代码风格
- 使用 TypeScript 严格模式
- 组件使用 Vue 3 Composition API + `<script setup>`
- 样式使用 SCSS 嵌套
- 遵循 Vue 风格指南

### 添加新功能步骤
1. 查看 `docs/api.md` 了解可用 API
2. 在 `src/services/musicApi.ts` 添加 API 方法
3. 如需状态管理，在 `src/stores/` 创建 store
4. 创建页面组件在 `src/views/`
5. 在 `src/router/index.ts` 添加路由
6. 在 `docs/api.md` 和 `docs/project.md` 更新文档

---

## 设计规范

### 配色方案
```css
主色调: linear-gradient(135deg, #667eea 0%, #764ba2 100%)
背景渐变: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)
白色文字: rgba(255, 255, 255, 1)
次级文字: rgba(255, 255, 255, 0.6)
占位文字: rgba(255, 255, 255, 0.4)
```

### 玻璃拟态效果
```css
background: rgba(255, 255, 255, 0.05);
backdrop-filter: blur(20px);
```

### 圆角规范
- 卡片: 16px - 20px
- 按钮: 12px
- 头像: 50% (圆形)

### 间距规范
- 页面边距: 20px
- 列表间距: 16px
- 元素间距: 4px, 8px, 12px, 16px, 24px

---

## 性能指标

### 当前状态
- 首屏加载: ~2s (开发环境)
- TypeScript 编译: ~3s
- 页面切换: <50ms
- 播放响应: <100ms

### 优化目标
- 首屏加载: <1.5s
- 打包体积: <500KB
- Lighthouse 评分: >90

---

## 部署

### 环境变量
```bash
VITE_API_BASE_URL=http://localhost:4000
```

### 构建步骤
```bash
npm run build
```
输出目录: `dist/`

### 部署到服务器
```bash
# 使用 nginx
cp -r dist/* /var/www/music/

# 或使用静态托管
npm run deploy
```

---

## 第三方依赖

 生产依赖:
```json
{
  "vue": "^3.x",
  "vue-router": "^4.x",
  "pinia": "^2.x",
  "element-plus": "^2.x",
  "qrcode": "^1.x"
}
```

开发依赖:
```json
{
  "@types/node": "^20.x",
  "@types/qrcode": "^1.x",
  "@vitejs/plugin-vue": "^5.x",
  "typescript": "^5.x",
  "vite": "^5.x",
  "vue-tsc": "^2.x"
}
```

---

## 版本历史

### v0.1.0 (2026-01-31) - 初版发布
- ✅ 核心播放功能完成
- ✅ 9个页面组件完成
- ✅ 19个 API 接口实现
- ✅ 完整的状态管理
- ✅ TypeScript 类型检查通过
- ✅ Apple Music 风格设计
- ✅ 玻璃拟态效果

### 未来规划
- v0.2.0: 歌曲详情、评论系统
- v0.3.0: MV 功能
- v1.0.0: 完整功能发布

---

## 参考

### 官方文档
- [Vue 3](https://cn.vuejs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://cn.vitejs.dev/)
- [Pinia](https://pinia.vuejs.org/zh/)

### API 文档
- [NeteaseCloudMusicApi](https://binaryify.github.io/NeteaseCloudMusicApi/#/)
- [网易云音乐 API](http://docs.neteasecloudmusicapi.binaryify.com)

### 设计参考
- [Apple Music](https://www.apple.com/apple-music/)
- [网易云音乐](https://music.163.com/)

---

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建 feature 分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

---

## 许可证

本项目仅供学习和研究使用，请勿用于商业用途。

---

## 联系方式

如有问题，请通过以下方式联系：
- 提交 Issue
- 发送邮件

---

**最后更新**: 2026-01-31  
**文档维护**: 开发团队
