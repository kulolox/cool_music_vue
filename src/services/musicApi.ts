import type { Song, Playlist } from '../types/music'

const API_BASE = 'http://localhost:4000'

interface NeteaseSong {
  id: number
  name: string
  artists?: Array<{ id: number; name: string }>
  album?: { id: number; name: string; picId?: number; picUrl?: string }
  al?: { id: number; name: string; picUrl?: string; pic?: number }
  ar?: Array<{ id: number; name: string }>
  duration: number
  mvid?: number
  alias?: string[]
  transNames?: string[]
}

interface SearchResponse {
  code: number
  result: {
    songs: NeteaseSong[]
    songCount: number
    hasMore: boolean
  }
}

interface PlaylistItem {
  id: number
  name: string
  picUrl?: string
  description?: string
  trackCount?: number
}

function transformSong(song: NeteaseSong): Song {
  let coverUrl = song.al?.picUrl || song.album?.picUrl
  
  return {
    id: song.id.toString(),
    name: song.transNames?.[0] || song.alias?.[0] || song.name,
    artist: (song.ar || song.artists || []).map(a => a.name).join(', '),
    album: song.al?.name || song.album?.name || '',
    duration: Math.floor(song.duration / 1000),
    cover: coverUrl || `https://picsum.photos/seed/${song.id}/300/300`,
    url: undefined,
    lyrics: undefined
  }
}

export const musicApi = {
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

  async getSongUrl(songId: string): Promise<string | undefined> {
    try {
      const response = await fetch(`${API_BASE}/song/download/url?id=${songId}`)
      const data = await response.json()
      if (data.code === 200 && data.data?.url) {
        return data.data.url
      }
      return undefined
    } catch (error) {
      console.error('Failed to load song URL:', error)
      return undefined
    }
  }
}
