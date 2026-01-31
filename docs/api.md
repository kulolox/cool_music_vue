# 网易云音乐 API 文档

本文档记录了网易云音乐API（http://localhost:4000）的接口使用情况和数据结构。

## API 基础信息

- **API 地址**: `http://localhost:4000`
- **文档地址**: http://docs.neteasecloudmusicapi.binaryify.com
- **状态**: 服务正常运行

## 已测试接口

### 1. 推荐歌单
**接口**: `/personalized`
**方法**: GET
**返回数据结构**:
```json
{
  "hasTaste": false,
  "code": 200,
  "category": 0,
  "result": [
    {
      "id": 13832648778,
      "type": 0,
      "name": "欧美经典丨那些好听的神曲!!!",
      "copywriter": "",
      "picUrl": "https://p2.music.126.net/0YiDC5O6P2Aald34nK-rOw==/109951171300848051.jpg",
      "canDislike": true,
      "trackNumberUpdateTime": 1764984365077,
      "playCount": 546422,
      "trackCount": 120,
      "highQuality": false,
      "alg": "bysong_profile_ol"
    }
  ]
}
```
**状态**: ✅ 正常

---

### 2. 歌单详情
**接口**: `/playlist/detail?id={playlistId}`
**方法**: GET
**示例**: `/playlist/detail?id=13832648778`
**返回数据结构**:
```json
{
  "code": 200,
  "playlist": {
    "id": 13832648778,
    "name": "歌单名称",
    "coverImgUrl": "https://...",
    "description": "歌单描述",
    "trackCount": 120,
    "tracks": [
      {
        "id": 25648017,
        "name": "I Knew You Were Trouble.",
        "ar": [{"id": 44266, "name": "Taylor Swift"}],
        "al": {
          "id": 2265005,
          "name": "I Knew You Were Trouble.",
          "picUrl": "https://p2.music.126.net/..."
        },
        "dt": 219720,
        "fee": 1,
        "privileges": {
          "fee": 1,
          "payed": 0,
          "freeTrialPrivilege": {
            "cannotListenReason": 1
          }
        }
      }
    ]
  }
}
```
**状态**: ✅ 正常

---

### 3. 搜索歌曲
**接口**: `/search?keywords={query}`
**方法**: GET
**示例**: `/search?keywords=周杰伦`
**返回数据结构**:
```json
{
  "code": 200,
  "result": {
    "songs": [
      {
        "id": 1392600538,
        "name": "歌曲名称",
        "ar": [{"name": "歌手名"}],
        "al": {"name": "专辑名", "picUrl": "https://..."},
        "dt": 123456
      }
    ],
    "songCount": 100,
    "hasMore": true
  }
}
```
**状态**: ✅ 正常

---

### 4. 推荐歌曲
**接口**: `/recommend/songs`
**方法**: GET
**返回数据结构**:
```json
{
  "code": 200,
  "data": {
    "dailySongs": [
      {
        "id": 3342360180,
        "name": "歌曲名",
        "ar": [{"name": "歌手名"}],
        "al": {"name": "专辑名", "picUrl": "https://..."},
        "dt": 180000
      }
    ]
  }
}
```
**状态**: ✅ 正常

---

### 5. 新歌速递
**接口**: `/top/song`
**方法**: GET
**返回数据结构**:
```json
{
  "code": 200,
  "data": [
    {
      "id": 3342360180,
      "name": "歌曲名",
      "ar": [{"name": "歌手名"}],
      "al": {"name": "专辑名", "picUrl": "https://..."},
      "dt": 180000,
      "st": 0
    }
  ]
}
```
**状态**: ✅ 正常
**注意**: `st` 字段为 0 表示免费可播放

---

### 6. 歌曲URL获取（已废弃）
**接口**: `/song/url?id={songId}`
**方法**: GET
**状态**: ❌ 404 已废弃

---

### 7. 歌曲下载URL（需要登录）
**接口**: `/song/download/url?id={songId}`
**方法**: GET
**示例**: `/song/download/url?id=25648017`
**返回数据结构**:
```json
{
  "code": 200,
  "data": {
    "id": 25648017,
    "url": null,
    "br": 0,
    "size": 0,
    "md5": null,
    "code": -105,
    "expi": 1200,
    "fee": 1,
    "payed": 0,
    "freeTrialPrivilege": {
      "cannotListenReason": 1
    }
  }
}
```
**状态**: ⚠️ 需要登录 VIP/付费
**错误码说明**:
- `code: -105` - 需要VIP或付费
- `code: -110` - 需要登录
- `url: null` - 无法获取播放链接

**fee字段说明**:
- `0` - 免费
- `1` - VIP
- `4` - 付费购买
- `8` - 需登录

---

### 8. 歌曲详情
**接口**: `/song/detail?ids={songId}`
**方法**: GET
**返回数据结构**:
```json
{
  "code": 200,
  "songs": [
    {
      "id": 25648017,
      "name": "I Knew You Were Trouble.",
      "ar": [{"id": 44266, "name": "Taylor Swift"}],
      "al": {"id": 2265005, "name": "...", "picUrl": "..."},
      "dt": 219720,
      "fee": 1,
      "h": {"br": 320000, "size": 8791815},
      "m": {"br": 192000, "size": 5275106},
      "l": {"br": 128000, "size": 3516752},
      "sq": {"br": 998908, "size": 27435030}
    }
  ],
  "privileges": [
    {
      "id": 25648017,
      "fee": 1,
      "payed": 0,
      "st": 0,
      "maxbr": 999000,
      "pl": 0,
      "dl": 0,
      "freeTrialPrivilege": {
        "cannotListenReason": 1
      }
    }
  ]
}
```
**状态**: ✅ 正常

---

### 9. 歌曲检查
**接口**: `/check/music?id={songId}`
**方法**: GET
**返回数据结构**:
```json
{
  "code": 200,
  "success": true,
  "message": "ok"
}
```
**状态**: ✅ 正常
**说明**: 只检查歌曲是否存在，不返回可用性

---

### 10. 歌词
**接口**: `/lyric?id={songId}`
**方法**: GET
**返回数据结构**:
```json
{
  "code": 200,
  "lrc": {
    "version": 1,
    "lyric": "[00:00.00]歌词内容"
  }
}
```
**状态**: ⚠️ 未测试（需要有效歌曲ID）

---

### 11. Banner
**接口**: `/banner`
**方法**: GET
**返回数据结构**:
```json
{
  "code": 200,
  "banners": [
    {
      "targetId": 0,
      "imageUrl": "https://p2.music.126.net/...",
      "targetType": 3000,
      "typeTitle": "活动",
      "url": "https://..."
    }
  ]
}
```
**状态**: ✅ 正常

---

### 12. 登录相关

#### 12.1 手机号登录
**接口**: `/login/cellphone?phone={phone}&password={password}`
**方法**: GET
**返回数据结构**:
```json
{
  "loginType": 1,
  "hitType": 800006,
  "code": 10004,
  "message": "当前登录存在安全风险，请稍后再试",
  "redirectUrl": "https://st.music.163.com/..."
}
```
**状态**: ⚠️ 存在安全限制

#### 12.2 二维码登录Key
**接口**: `/login/qr/key`
**方法**: GET
**返回数据结构**:
```json
{
  "code": 200,
  "data": {
    "code": 200,
    "unikey": "69aa2cf4-4733-4aba-95f6-fb5c69bcaf7a"
  }
}
```
**状态**: ✅ 正常
**说明**: 需要进一步实现二维码扫码流程

#### 12.3 二维码登录页面
**接口**: `/qrlogin.html`
**方法**: GET
**状态**: ✅ 可用于实现完整的二维码登录

---

### 13. Scrobble（播放记录）
**接口**: `/scrobble?id={songId}&sourceid={sourceId}&time={time}`
**方法**: GET
**示例**: `/scrobble?id=3343911620&sourceid=3680513558&time=123`
**返回数据结构**:
```json
{
  "code": 200,
  "data": "success",
  "message": ""
}
```
**状态**: ✅ 正常

---

## 数据转换说明

### 原始数据 → 应用数据

```typescript
interface NeteaseSong {
  id: number
  name: string
  artists?: Array<{ id: number; name: string }>
  album?: { id: number; name: string; picUrl?: string }
  al?: { id: number; name: string; picUrl?: string }
  ar?: Array<{ id: number; name: string }>
  duration: number // 毫秒
  fee: number // 0=免费, 1=VIP, 4=付费, 8=需登录
}

interface Song {
  id: string
  name: string
  artist: string
  album: string
  duration: number // 秒
  cover?: string
  url?: string
  urlExpires?: number
  lyrics?: string
}
```

**转换逻辑**:
- `id`: number → string
- `duration`: 毫秒 → 秒 (`Math.floor(duration / 1000)`)
- `artist`: `ar || artists` 数组合并为字符串
- `cover`: `al?.picUrl || album?.picUrl`

---

## 已知问题和限制

### 1. 音频播放URL无法获取
- **原因**: 网易云音乐API要求登录才能获取播放URL
- **影响**: 当前无法实际播放音频
- **错误码**: 
  - `code: -105` - 需要VIP
  - `code: -110` - 需要登录
- **解决方案**:
  - 实现二维码登录功能
  - 或使用已授权的cookie/token
  - 或开发阶段使用模拟数据

### 2. 登录限制
- 手机号登录存在安全风险限制
- 二维码登录需要完整的流程序列
- 建议使用二维码登录方式

### 3. 费用类型
- `fee: 0` - 免费，可以直接播放
- `fee: 1` - VIP，需要VIP账号
- `fee: 4` - 付费购买
- `fee: 8` - 需要登录

---

## 推荐的登录实现方案

### 二维码登录流程
1. 获取二维码Key: `GET /login/qr/key`
2. 创建二维码: 使用返回的unikey
3. 轮询扫码状态: `GET /login/qr/check?key={unikey}`
4. 扫码成功后获取token
5. 保存cookie/tok en用于后续请求

### Cookie 保存
- 登录成功后，保存响应的cookie
- 后续请求携带cookie
- 可以使用localStorage保存

---

## 测试数据

### 有效歌单ID
- `13832648778` - 欧美经典
- `13956252754` - 进口心脏起搏器
- `977289128` - 黄家驹经典

### 有效歌曲ID（需要登录）
- `25648017` - Taylor Swift (fee: 1, VIP)
- `11759` - 免费歌曲 (fee: 0)
- `3342360180` - 新歌

---

## 当前实现状态

| 功能 | 状态 | 说明 |
|-----|------|------|
| 获取推荐歌单 | ✅ | 正常 |
| 获取歌单详情 | ✅ | 正常 |
| 搜索歌曲 | ✅ | 正常 |
| 获取推荐歌曲 | ✅ | 正常 |
| 获取新歌 | ✅ | 正常 |
| 获取歌词 | ⚠️ | 未充分测试 |
| 获取音频URL | ❌ | 需要登录 |
| 播放音频 | ❌ | 无法获取URL |
| 登录 | ⚠️ | 需要实现 |

---

## 更新记录

### 2026-01-31
- 初始文档创建
- 记录已测试的13个接口
- 标注音频URL获取问题
- 记录登录相关信息
