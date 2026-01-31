import type { Song, Playlist } from '../types/music'
import CryptoJS from 'crypto-js'

const API_BASE = 'http://localhost:4000'

// 网易云音乐API返回的歌曲数据格式
interface NeteaseSong {
  id: number
  name: string
  artists?: Array<{ id: number; name: string }>
  album?: { id: number; name: string; picId?: number; picUrl?: string }
  al?: { id: number; name: string; picUrl?: string; pic?: number }
  ar?: Array<{ id: number; name: string }>
  duration?: number
  dt?: number
  mvid?: number
  alias?: string[]
  transNames?: string[]
}

// 搜索响应格式
interface SearchResponse {
  code: number
  result: {
    songs: NeteaseSong[]
    songCount: number
    hasMore: boolean
  }
}

// 歌单项格式
interface PlaylistItem {
  id: number
  name: string
  picUrl?: string
  description?: string
  trackCount?: number
}

// 转换网易云音乐歌曲数据为内部格式
function transformSong(song: NeteaseSong): Song {
  let coverUrl = song.al?.picUrl || song.album?.picUrl
  const durationMs = song.dt || song.duration || 0
  
  return {
    id: song.id.toString(),
    name: song.transNames?.[0] || song.alias?.[0] || song.name,
    artist: (song.ar || song.artists || []).map(a => a.name).join(', '),
    album: song.al?.name || song.album?.name || '',
    duration: Math.floor(durationMs / 1000),
    cover: coverUrl || `https://picsum.photos/seed/${song.id}/300/300`,
    url: undefined,
    lyrics: undefined
  }
}

export const musicApi = {
  // 获取每日推荐歌曲
  async getRecommendedSongs(): Promise<Song[]> {
    try {
      const response = await fetch(`${API_BASE}/recommend/songs`)
      const data = await response.json()
      if (data.data?.dailySongs) {
        return data.data.dailySongs.map(transformSong)
      }
      return []
    } catch {
      const songsFromSearch = await musicApi.searchSongs('流行')
      return songsFromSearch.slice(0, 10)
    }
  },

  // 获取推荐歌单
  async getPlaylists(): Promise<Playlist[]> {
    try {
      const response = await fetch(`${API_BASE}/personalized`)
      const data = await response.json()
      if (data.result) {
        return data.result.slice(0, 5).map((item: PlaylistItem) => ({
          id: item.id.toString(),
          name: item.name,
          cover: item.picUrl || `https://picsum.photos/seed/${item.id}/300/300`,
          description: item.description || '',
          songCount: item.trackCount || 0,
          songs: []
        }))
      }
      return []
    } catch {
      return []
    }
  },

  // 获取新歌速递
  async getNewSongs(): Promise<Song[]> {
    try {
      const response = await fetch(`${API_BASE}/top/song`)
      const data = await response.json()
      if (data.data) {
        return data.data.slice(0, 10).map(transformSong)
      }
      return []
    } catch {
      const songsFromSearch = await musicApi.searchSongs('新歌')
      return songsFromSearch.slice(0, 8)
    }
  },

  // 搜索歌曲
  async searchSongs(query: string): Promise<Song[]> {
    try {
      const response = await fetch(`${API_BASE}/search?keywords=${encodeURIComponent(query)}`)
      const data: SearchResponse = await response.json()
      if (data.code === 200 && data.result?.songs) {
        return data.result.songs.map(transformSong).slice(0, 30)
      }
      return []
    } catch (error) {
      console.error('Search failed:', error)
      return []
    }
  },

  // 搜索歌手
  async searchArtists(query: string): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE}/search?keywords=${encodeURIComponent(query)}&type=100`)
      const data = await response.json()
      if (data.code === 200 && data.result?.artists) {
        return data.result.artists
      }
      return []
    } catch (error) {
      console.error('Artist search failed:', error)
      return []
    }
  },

  // 获取歌曲歌词
  async getSongLyrics(songId: string): Promise<string> {
    try {
      const response = await fetch(`${API_BASE}/lyric?id=${songId}`)
      const data = await response.json()
      if (data.code === 200 && data.lrc?.lyric) {
        return data.lrc.lyric
      }
      return '[00:00.00]暂无歌词'
    } catch (error) {
      console.error('Failed to load lyrics:', error)
      return '[00:00.00]暂无歌词'
    }
  },

  // 获取歌曲播放URL
  async getSongUrl(songId: string): Promise<{ url: string; expires: number } | undefined> {
    try {
      const response = await fetch(`${API_BASE}/song/download/url?id=${songId}`)
      const data = await response.json()
      if (data.code === 200 && data.data?.url) {
        console.log(`Got URL for song ${songId}:`, data.data.url)
        return {
          url: data.data.url,
          expires: Date.now() + (data.data.expi || 1200000)
        }
      }
      console.log(`No URL available for song ${songId}, code: ${data.data?.code || data.code}, fee: ${data.data?.fee}`)
      return undefined
    } catch (error) {
      console.error('Failed to load song URL:', error)
      return undefined
    }
  },

  // 获取歌单详情
  async getPlaylistDetail(playlistId: string): Promise<Playlist | null> {
    try {
      const response = await fetch(`${API_BASE}/playlist/detail?id=${playlistId}`)
      const data = await response.json()
      if (data.code === 200 && data.playlist) {
        const playlist = data.playlist
        const songs = playlist.tracks?.map(transformSong) || []
        
        return {
          id: playlist.id.toString(),
          name: playlist.name,
          cover: playlist.coverImgUrl || `https://picsum.photos/seed/${playlist.id}/300/300`,
          description: playlist.description || '',
          songCount: playlist.trackCount || songs.length,
          songs
        }
      }
      return null
    } catch (error) {
      console.error('Failed to load playlist detail:', error)
      return null
    }
  },

  // 获取二维码登录密钥
  async getQrKey(): Promise<{ unikey: string } | null> {
    try {
      const response = await fetch(`${API_BASE}/login/qr/key?timestamp=${Date.now()}`)
      const data = await response.json()
      if (data.code === 200 && data.data?.unikey) {
        return { unikey: data.data.unikey }
      }
      return null
    } catch (error) {
      console.error('Failed to get QR key:', error)
      return null
    }
  },

  // 获取二维码图片
  async getQrCreate(key: string): Promise<{ qrimg: string } | null> {
    try {
      const response = await fetch(`${API_BASE}/login/qr/create?key=${key}&qrimg=true&timestamp=${Date.now()}`)
      const data = await response.json()
      if (data.code === 200 && data.data?.qrimg) {
        return { qrimg: data.data.qrimg }
      }
      return null
    } catch (error) {
      console.error('Failed to get QR create:', error)
      return null
    }
  },

  // 检查二维码登录状态
  async checkQrStatus(unikey: string): Promise<{ code: number; message?: string; cookie?: string }> {
    try {
      const response = await fetch(`${API_BASE}/login/qr/check?key=${unikey}&timestamp=${Date.now()}`)
      const data = await response.json()
      return {
        code: data.code,
        message: data.message,
        cookie: data.cookie
      }
    } catch (error) {
      console.error('Failed to check QR status:', error)
      return { code: -1 }
    }
  },

  // 手机号登录 (使用MD5加密密码)
  async loginWithPhone(phone: string, password: string): Promise<any> {
    try {
      const md5Password = CryptoJS.MD5(password).toString()
      const response = await fetch(`${API_BASE}/login/cellphone?phone=${encodeURIComponent(phone)}&md5_password=${encodeURIComponent(md5Password)}&timestamp=${Date.now()}`)
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Failed to login with phone:', error)
      throw new Error('登录失败，请稍后重试')
    }
  },

  // 发送验证码
  async sendCaptcha(phone: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/captcha/sent?phone=${encodeURIComponent(phone)}&timestamp=${Date.now()}`)
      const data = await response.json()
      return data.code === 200
    } catch (error) {
      console.error('Failed to send captcha:', error)
      return false
    }
  },

  // 验证码登录
  async loginWithCaptcha(phone: string, captcha: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE}/login/cellphone?phone=${encodeURIComponent(phone)}&captcha=${encodeURIComponent(captcha)}&timestamp=${Date.now()}`)
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Failed to login with captcha:', error)
      throw new Error('登录失败，请稍后重试')
    }
  },

  // 校验验证码
  async verifyCaptcha(phone: string, captcha: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/captcha/verify?phone=${encodeURIComponent(phone)}&captcha=${encodeURIComponent(captcha)}&timestamp=${Date.now()}`)
      const data = await response.json()
      return data.code === 200 && data.data === true
    } catch (error) {
      console.error('Failed to verify captcha:', error)
      return false
    }
  },

  // 保存登录token
  async saveLoginToken(loginResult: any): Promise<void> {
    if (loginResult?.cookie) {
      localStorage.setItem('music_cookie', loginResult.cookie)
    }
  },

  // 获取保存的cookie
  getCookie(): string | null {
    return localStorage.getItem('music_cookie')
  },

  // 检查登录状态
  async checkLoginStatus(): Promise<{ loggedIn: boolean; profile?: any }> {
    try {
      const cookie = this.getCookie()
      const response = await fetch(`${API_BASE}/login/status${cookie ? `?cookie=${encodeURIComponent(cookie)}` : ''}`)
      const data = await response.json()
      
      if (data.code === 200 && data.data?.profile) {
        return {
          loggedIn: true,
          profile: data.data.profile
        }
      }
      return { loggedIn: false }
    } catch (error) {
      console.error('Failed to check login status:', error)
      return { loggedIn: false }
    }
  },

  // 退出登录
  async logout(): Promise<boolean> {
    try {
      const cookie = this.getCookie()
      const response = await fetch(`${API_BASE}/logout${cookie ? `?cookie=${encodeURIComponent(cookie)}` : ''}`)
      const data = await response.json()
      
      if (data.code === 200) {
        localStorage.removeItem('music_cookie')
        return true
      }
      return false
    } catch (error) {
      console.error('Failed to logout:', error)
      return false
    }
  },

  // 获取用户详情
  async getUserDetail(uid: string): Promise<any> {
    try {
      const cookie = this.getCookie()
      const response = await fetch(`${API_BASE}/user/detail?uid=${uid}${cookie ? `&cookie=${encodeURIComponent(cookie)}` : ''}`)
      const data = await response.json()
      
      if (data.code === 200 && data.profile) {
        return data.profile
      }
      return null
    } catch (error) {
      console.error('Failed to get user detail:', error)
      return null
    }
  },

  // 获取用户歌单
  async getUserPlaylists(uid: string): Promise<any[]> {
    try {
      const cookie = this.getCookie()
      const response = await fetch(`${API_BASE}/user/playlist?uid=${uid}${cookie ? `&cookie=${encodeURIComponent(cookie)}` : ''}`)
      const data = await response.json()
      
      if (data.code === 200 && data.playlist) {
        return data.playlist
      }
      return []
    } catch (error) {
      console.error('Failed to get user playlists:', error)
      return []
    }
  },

  // 获取排行榜列表
  async getRankingLists(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE}/toplist`)
      const data = await response.json()
      
      if (data.code === 200 && data.list) {
        return data.list
      }
      return []
    } catch (error) {
      console.error('Failed to get ranking lists:', error)
      return []
    }
  },

  // 获取歌手详情
  async getArtistDetail(artistId: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE}/artist/detail?id=${artistId}`)
      const data = await response.json()
      
      if (data.code === 200 && data.data) {
        return data.data
      }
      return null
    } catch (error) {
      console.error('Failed to get artist detail:', error)
      return null
    }
  },

  // 获取歌手专辑
  async getArtistAlbums(artistId: string): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE}/artist/album?id=${artistId}`)
      const data = await response.json()
      
      if (data.code === 200 && data.hotAlbums) {
        return data.hotAlbums
      }
      return []
    } catch (error) {
      console.error('Failed to get artist albums:', error)
      return []
    }
  },

  // 获取歌手热门歌曲
  async getArtistSongs(artistId: string): Promise<Song[]> {
    try {
      const response = await fetch(`${API_BASE}/artist/songs?id=${artistId}`)
      const data = await response.json()
      
      if (data.code === 200) {
        if (data.songs && Array.isArray(data.songs)) {
          return (data.songs as NeteaseSong[]).map((s: NeteaseSong) => ({ ...s, duration: (s.duration || 0) / 1000 })).map(transformSong)
        } else if (data.hotSongs && Array.isArray(data.hotSongs)) {
          return (data.hotSongs as NeteaseSong[]).map((s: NeteaseSong) => ({ ...s, dt: (s.duration || 0) * 1000 })).map(transformSong)
        }
      }
      return []
    } catch (error) {
      console.error('Failed to get artist songs:', error)
      return []
    }
  },

  // 获取专辑详情
  async getAlbumDetail(albumId: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE}/album?id=${albumId}`)
      const data = await response.json()
      
      if (data.code === 200 && data.album) {
        return {
          album: data.album,
          songs: data.songs.map(transformSong)
        }
      }
      return null
    } catch (error) {
      console.error('Failed to get album detail:', error)
      return null
    }
  },

  // 喜欢歌曲
  async likeSong(songId: string, like: boolean = true): Promise<boolean> {
    try {
      const cookie = this.getCookie()
      if (!cookie) {
        console.error('Not logged in')
        return false
      }
      
      const response = await fetch(`${API_BASE}/like?id=${songId}&like=${like}&cookie=${encodeURIComponent(cookie)}`)
      const data = await response.json()
      
      if (data.code === 200) {
        return true
      }
      return false
    } catch (error) {
      console.error('Failed to like song:', error)
      return false
    }
  },

  // 获取喜欢歌曲列表
  async getLikelist(uid?: string): Promise<any> {
    try {
      const cookie = this.getCookie()
      let url = `${API_BASE}/likelist`
      if (uid) {
        url += `?uid=${uid}`
      }
      if (cookie) {
        url += `${uid ? '&' : '?'}cookie=${encodeURIComponent(cookie)}`
      }
      
      const response = await fetch(url)
      const data = await response.json()
      
      if (data.code === 200) {
        return data
      }
      return null
    } catch (error) {
      console.error('Failed to get likelist:', error)
      return null
    }
  },

  // 获取推荐电台
  async getRecommendedRadios(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE}/dj/recommend?timestamp=${Date.now()}`)
      const data = await response.json()
      if (data.code === 200 && data.djRadios) {
        return data.djRadios
      }
      return []
    } catch (error) {
      console.error('Failed to get recommended radios:', error)
      return []
    }
  },

  // 获取电台分类
  async getRadioCategories(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE}/dj/catelist?timestamp=${Date.now()}`)
      const data = await response.json()
      if (data.code === 200 && data.categories) {
        return data.categories
      }
      return []
    } catch (error) {
      console.error('Failed to get radio categories:', error)
      return []
    }
  },

  // 获取电台节目列表
  async getRadioPrograms(radioId: string, offset: number = 0, limit: number = 30): Promise<any> {
    try {
      const response = await fetch(`${API_BASE}/dj/program?rid=${radioId}&offset=${offset}&limit=${limit}&timestamp=${Date.now()}`)
      const data = await response.json()
      if (data.code === 200) {
        return data
      }
      return null
    } catch (error) {
      console.error('Failed to get radio programs:', error)
      return null
    }
  },

  // 获取电台节目详情
  async getProgramDetail(id: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE}/dj/program/detail?id=${id}&timestamp=${Date.now()}`)
      const data = await response.json()
      if (data.code === 200 && data.program) {
        return data.program
      }
      return null
    } catch (error) {
      console.error('Failed to get program detail:', error)
      return null
    }
  },

  // 获取歌单所有分类
  async getCatlist(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE}/playlist/catlist?timestamp=${Date.now()}`)
      const data = await response.json()
      if (data.code === 200 && data.sub) {
        return data.sub
      }
      return []
    } catch (error) {
      console.error('Failed to get catlist:', error)
      return []
    }
  },

  // 获取热门歌单分类
  async getHotCatlist(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE}/playlist/hot?timestamp=${Date.now()}`)
      const data = await response.json()
      if (data.code === 200 && data.tags) {
        return data.tags
      }
      return []
    } catch (error) {
      console.error('Failed to get hot catlist:', error)
      return []
    }
  },

  // 获取歌单列表
  async getAlbumList(limit: number, cat: string = '全部', offset: number = 0, order: string = 'hot'): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE}/top/playlist/?limit=${limit}&order=${order}&offset=${offset}&cat=${encodeURIComponent(cat)}&timestamp=${Date.now()}`)
      const data = await response.json()
      if (data.code === 200 && data.playlists) {
        return data.playlists
      }
      return []
    } catch (error) {
      console.error('Failed to get album list:', error)
      return []
    }
  }
}
