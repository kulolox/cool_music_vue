export interface Song {
  id: string
  name: string
  artist: string
  album: string
  duration: number
  cover?: string
  url?: string
  urlExpires?: number
  lyrics?: string
}

export interface Playlist {
  id: string
  name: string
  cover: string
  description: string
  songCount: number
  songs: Song[]
}

export interface Artist {
  id: string
  name: string
  avatar?: string
  bio?: string
}

export interface SearchResponse {
  songs: Song[]
  artists: Artist[]
}

export interface PlayerState {
  currentSong: Song | null
  isPlaying: boolean
  currentTime: number
  duration: number
  playlist: Song[]
  currentIndex: number
}
