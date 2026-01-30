<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterView, useRouter, useRoute } from 'vue-router'
import { Search, VideoPlay, VideoPause } from '@element-plus/icons-vue'
import { usePlayerStore } from './stores/player'

const router = useRouter()
const route = useRoute()
const playerStore = usePlayerStore()
const searchQuery = ref('')
const audioRef = ref<HTMLAudioElement | null>(null)

const isPlayerPage = computed(() => route.name === 'player')

async function playAudio() {
  if (audioRef.value) {
    try {
      await audioRef.value.play()
    } catch (error) {
      console.error('Failed to play:', error)
      playerStore.pause()
    }
  }
}

function togglePlay() {
  if (playerStore.isPlaying) {
    playerStore.pause()
  } else {
    playerStore.play()
  }
}

function handleSearch() {
  if (searchQuery.value.trim()) {
    router.push(`/search`)
  } else {
    router.push('/search')
  }
}

watch(
  () => playerStore.currentSong?.url,
  (newUrl) => {
    if (audioRef.value && newUrl) {
      const audio = audioRef.value
      
      const handleCanPlay = () => {
        if (playerStore.isPlaying) {
          playAudio()
        }
        audio.removeEventListener('canplay', handleCanPlay)
      }
      
      audio.addEventListener('canplay', handleCanPlay)
      audio.src = newUrl
      audio.load()
      
      if (audio.readyState >= audio.HAVE_FUTURE_DATA && playerStore.isPlaying) {
        playAudio()
      }
    }
  },
  { immediate: true }
)

watch(
  () => playerStore.isPlaying,
  (isPlaying) => {
    if (audioRef.value) {
      if (isPlaying) {
        if (audioRef.value.readyState >= audioRef.value.HAVE_CURRENT_DATA) {
          playAudio()
        }
      } else {
        audioRef.value.pause()
      }
    }
  }
)

watch(
  () => playerStore.currentTime,
  (newTime) => {
    if (audioRef.value && Math.abs(audioRef.value.currentTime - newTime) > 0.5) {
      audioRef.value.currentTime = newTime
    }
  }
)

function handleTimeUpdate() {
  if (audioRef.value) {
    playerStore.updateTime(audioRef.value.currentTime)
  }
}

function handleLoadedMetadata() {
  if (audioRef.value) {
    playerStore.updateDuration(audioRef.value.duration)
  }
}

function handleEnded() {
  playerStore.playNext()
}

function handleError() {
  playerStore.setError('播放失败，音频源不可用')
}

const timeUpdateHandler = handleTimeUpdate
const loadedMetadataHandler = handleLoadedMetadata
const endedHandler = handleEnded
const errorHandler = handleError

onMounted(() => {
  if (audioRef.value) {
    audioRef.value.addEventListener('timeupdate', timeUpdateHandler)
    audioRef.value.addEventListener('loadedmetadata', loadedMetadataHandler)
    audioRef.value.addEventListener('ended', endedHandler)
    audioRef.value.addEventListener('error', errorHandler)
  }
})

onBeforeUnmount(() => {
  if (audioRef.value) {
    audioRef.value.removeEventListener('timeupdate', timeUpdateHandler)
    audioRef.value.removeEventListener('loadedmetadata', loadedMetadataHandler)
    audioRef.value.removeEventListener('ended', endedHandler)
    audioRef.value.removeEventListener('error', errorHandler)
  }
})
</script>

<template>
  <div class="app">
    <audio ref="audioRef" style="display: none"></audio>
    <div class="main-content">
      <header v-if="!isPlayerPage" class="header">
        <h1 class="logo">Music</h1>
        <div class="search-box" @click="handleSearch">
          <Search class="search-icon" />
          <span class="search-placeholder">搜索歌曲、歌手...</span>
        </div>
      </header>
      <RouterView v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
    </div>
    <div v-if="playerStore.hasSong && !isPlayerPage" class="mini-player">
      <img :src="playerStore.currentSong?.cover" alt="cover" class="mini-cover" @click="router.push(`/player/${playerStore.currentSong?.id}`)" />
      <div class="mini-info" @click="router.push(`/player/${playerStore.currentSong?.id}`)">
        <div class="mini-title">{{ playerStore.currentSong?.name }}</div>
        <div class="mini-artist">{{ playerStore.currentSong?.artist }}</div>
      </div>
      <button class="mini-play-btn" @click.stop="togglePlay">
        <VideoPause v-if="playerStore.isPlaying" />
        <VideoPlay v-else />
      </button>
      <div class="mini-progress" :style="{ width: playerStore.progress + '%' }"></div>
    </div>
  </div>
</template>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  min-height: 100vh;
  color: #fff;
  overflow-x: hidden;
}

.app {
  min-height: 100vh;
  position: relative;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px);
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  font-size: 20px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.search-box {
  flex: 1;
  margin-left: 12px;
  padding: 9px 13px;
  background: rgba(0, 0, 0, 0.15);
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.search-box:hover {
  background: rgba(0, 0, 0, 0.2);
}

.search-box:active {
  background: rgba(0, 0, 0, 0.25);
}

.search-icon {
  width: 16px;
  height: 16px;
  color: rgba(255, 255, 255, 0.5);
}

.search-placeholder {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
}

.search-btn {
  width: 40px;
  height: 40px;
  border-radius: 20px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.search-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

.mini-player {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  padding: 12px 20px;
  background: rgba(26, 26, 46, 0.95);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 1000;
}

.mini-cover {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  object-fit: cover;
}

.mini-info {
  flex: 1;
  min-width: 0;
}

.mini-play-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 10;

  :deep(svg) {
    width: 20px;
    height: 20px;
    margin-left: 1px;
  }
}

.mini-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-artist {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  background: linear-gradient(90deg, #667eea, #764ba2);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
