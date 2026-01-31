import type { Song, Playlist } from '../types/music'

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
      const response = await fetch(`${API_BASE}/login/qr/key`)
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

  // 检查二维码登录状态
  async checkQrStatus(unikey: string): Promise<{ code: number; message?: string }> {
    try {
      const response = await fetch(`${API_BASE}/login/qr/check?key=${unikey}`)
      const data = await response.json()
      return {
        code: data.code,
        message: data.message
      }
    } catch (error) {
      console.error('Failed to check QR status:', error)
      return { code: -1 }
    }
  },

  // 手机号登录
  async loginWithPhone(phone: string, password: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE}/login/cellphone?phone=${encodeURIComponent(phone)}&password=${encodeURIComponent(password)}`)
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Failed to login with phone:', error)
      throw new Error('登录失败，请稍后重试')
    }
  },

  // 保存登录token
  async saveLoginToken(loginResult: any): Promise<void> {
    const response = await fetch(`${API_BASE}/login/status`)
    const data = await response.json()
    
    if (data.code === 200 && data.data?.cookie) {
      localStorage.setItem('music_cookie', data.data.cookie)
    }
  },

  // 获取保存的cookie
  getCookie(): string | null {
    return localStorage.getItem('music_cookie')
  }
}
