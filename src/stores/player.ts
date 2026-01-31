import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import type { Song } from '../types/music'
import { musicApi } from '../services/musicApi'

const STORAGE_KEY = 'player_state'

// 持久化播放状态到localStorage
function saveToStorage(state: any) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.error('Failed to save player state:', e)
  }
}

// 从localStorage加载播放状态
function loadFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('Failed to load player state:', e)
  }
  return null
}

export const usePlayerStore = defineStore('player', () => {
  const savedState = loadFromStorage()
  
  // 播放状态
  const currentSong = ref<Song | null>(savedState?.currentSong || null)
  const isPlaying = ref(savedState?.isPlaying || false)
  const currentTime = ref(savedState?.currentTime || 0)
  const duration = ref(savedState?.duration || 0)
  const playlist = ref<Song[]>(savedState?.playlist || [])
  const currentIndex = ref(savedState?.currentIndex || 0)
  const hasError = ref(false)
  const errorMessage = ref('')
  const urlReloading = ref(false)

  // 计算属性
  const hasSong = computed(() => currentSong.value !== null)
  const progress = computed(() => 
    duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0
  )

  // 监听状态变化并持久化
  watch(
    () => ({
      currentSong: currentSong.value,
      isPlaying: isPlaying.value,
      currentTime: currentTime.value,
      duration: duration.value,
      playlist: playlist.value,
      currentIndex: currentIndex.value
    }),
    (state) => {
      saveToStorage(state)
    },
    { deep: true }
  )

  // 加载歌曲URL
  async function loadSongUrl(song: Song) {
    const urlData = await musicApi.getSongUrl(song.id)
    if (!urlData) {
      return {
        ...song,
        url: undefined,
        urlExpires: undefined
      }
    }
    return {
      ...song,
      url: urlData.url,
      urlExpires: urlData.expires
    }
  }

  // 设置当前播放歌曲
  async function setSong(song: Song, list?: Song[], index?: number) {
    const songWithUrl = await loadSongUrl(song)
    currentSong.value = songWithUrl as Song
    if (list) playlist.value = list
    if (index !== undefined) {
      currentIndex.value = index
    } else if (list) {
      currentIndex.value = list.findIndex(s => s.id === song.id)
    }
    currentTime.value = 0
    duration.value = song.duration
    
    if (!songWithUrl.url) {
      hasError.value = true
      errorMessage.value = '此歌曲需要VIP或暂时无法播放'
      isPlaying.value = false
    } else {
      hasError.value = false
      errorMessage.value = ''
      isPlaying.value = true
    }
  }

  // 重新加载过期的歌曲URL
  async function reloadSongUrl() {
    if (currentSong.value && !urlReloading.value) {
      urlReloading.value = true
      try {
        const urlData = await musicApi.getSongUrl(currentSong.value.id)
        if (urlData) {
          currentSong.value = {
            ...currentSong.value,
            url: urlData.url,
            urlExpires: urlData.expires
          } as Song
          hasError.value = false
          errorMessage.value = ''
          return true
        }
      } finally {
        urlReloading.value = false
      }
    }
    return false
  }

  // 检查URL是否过期
  function isUrlExpired(): boolean {
    if (!currentSong.value?.urlExpires) {
      return false
    }
    return Date.now() > currentSong.value.urlExpires
  }

  function play() {
    isPlaying.value = true
  }

  async function playSong(song: Song) {
    await setSong(song, [song], 0)
  }

  function pause() {
    isPlaying.value = false
  }

  function updateTime(time: number) {
    currentTime.value = time
  }

  function updateDuration(time: number) {
    duration.value = time
  }

  // 播放下一首
  async function playNext() {
    if (playlist.value.length === 0) return
    hasError.value = false
    errorMessage.value = ''
    currentIndex.value = (currentIndex.value + 1) % playlist.value.length
    const nextSong = playlist.value[currentIndex.value]
    if (nextSong) {
      await setSong(nextSong, playlist.value, currentIndex.value)
    }
    currentTime.value = 0
  }

  // 播放上一首
  async function playPrev() {
    if (playlist.value.length === 0) return
    hasError.value = false
    errorMessage.value = ''
    currentIndex.value = currentIndex.value === 0 ? playlist.value.length - 1 : currentIndex.value - 1
    const prevSong = playlist.value[currentIndex.value]
    if (prevSong) {
      await setSong(prevSong, playlist.value, currentIndex.value)
    }
    currentTime.value = 0
  }

  function setError(message: string) {
    hasError.value = true
    errorMessage.value = message
    pause()
  }

  function clearError() {
    hasError.value = false
    errorMessage.value = ''
  }

  function setPlaylist(list: Song[]) {
    playlist.value = list
  }

  return {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    playlist,
    currentIndex,
    hasSong,
    progress,
    hasError,
    errorMessage,
    urlReloading,
    setSong,
    setPlaylist,
    reloadSongUrl,
    isUrlExpired,
    play,
    pause,
    playSong,
    updateTime,
    updateDuration,
    playNext,
    playPrev,
    setError,
    clearError
  }
})
