<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterView, useRouter, useRoute } from 'vue-router'
import { Search, Menu } from '@element-plus/icons-vue'
import MiniPlayer from './components/MiniPlayer.vue'
import Sidebar from './components/Sidebar.vue'
import { usePlayerStore } from './stores/player'
import { useUserStore } from './stores/user'

const router = useRouter()
const route = useRoute()
const playerStore = usePlayerStore()
const userStore = useUserStore()
const searchQuery = ref('')
const audioRef = ref<HTMLAudioElement | null>(null)
const sidebarOpen = ref(false)
const touchStart = ref({ x: 0, y: 0 })

const isPlayerPage = computed(() => route.name === 'player')
const showHeader = computed(() => route.name === 'home' || route.name === 'search')
const isLoginPage = computed(() => route.name === 'login')

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}

function handleTouchStart(e: TouchEvent) {
  touchStart.value = {
    x: e.touches[0]?.clientX || 0,
    y: e.touches[0]?.clientY || 0
  }
}

function handleTouchEnd(e: TouchEvent) {
  const touchEnd = {
    x: e.changedTouches[0]?.clientX || 0,
    y: e.changedTouches[0]?.clientY || 0
  }
  
  const deltaX = touchEnd.x - touchStart.value.x
  const deltaY = touchEnd.y - touchStart.value.y
  
  if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
    if (deltaX > 0 && touchStart.value.x < 30) {
      sidebarOpen.value = true
    } else if (deltaX < 0 && sidebarOpen.value) {
      sidebarOpen.value = false
    }
  }
}

// 播放音频并处理URL过期
async function playAudio() {
  if (!audioRef.value) return
  
  if (playerStore.isUrlExpired()) {
    console.log('URL expired, reloading before play...')
    const reloaded = await playerStore.reloadSongUrl()
    if (!reloaded) {
      console.error('Failed to reload expired URL')
      playerStore.pause()
      return
    }
  }
  
  try {
    await audioRef.value.play()
  } catch (error) {
    console.error('Failed to play:', error)
    playerStore.pause()
  }
}

// 导航到搜索页
function handleSearch() {
  router.push('/search')
}

// 导航到个人中心
function handleProfile() {
  router.push('/profile')
}

// 导航到登录页
function handleLogin() {
  router.push('/login')
}

// 导航到排行榜
function handleRanking() {
  router.push('/ranking')
}

// 监听歌曲URL变化并自动播放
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

// 监听播放状态变化
watch(
  () => playerStore.isPlaying,
  (isPlaying) => {
    if (audioRef.value) {
      if (isPlaying) {
        playAudio()
      } else {
        audioRef.value.pause()
      }
    }
  }
)

// 监听路由变化，恢复播放状态
watch(
  () => route.name,
  () => {
    const tryResumePlayback = (attempts = 0) => {
      if (playerStore.isPlaying && audioRef.value && audioRef.value.paused && audioRef.value.src) {
        playAudio().catch((error) => {
          if (attempts < 3) {
            setTimeout(() => tryResumePlayback(attempts + 1), 100)
          }
        })
      }
    }
    setTimeout(() => tryResumePlayback(), 50)
  }
)

// 监听当前播放时间，同步到store
watch(
  () => playerStore.currentTime,
  (newTime) => {
    if (audioRef.value && Math.abs(audioRef.value.currentTime - newTime) > 0.5) {
      audioRef.value.currentTime = newTime
    }
  }
)

// 音频事件处理函数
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

async function handleError() {
  const wasPlaying = playerStore.isPlaying
  
  if (playerStore.isUrlExpired()) {
    console.log('URL expired, reloading...')
    const reloaded = await playerStore.reloadSongUrl()
    if (reloaded && wasPlaying) {
      playerStore.play()
    }
  } else {
    playerStore.setError('播放失败，音频源不可用')
  }
}

const timeUpdateHandler = handleTimeUpdate
const loadedMetadataHandler = handleLoadedMetadata
const endedHandler = handleEnded
const errorHandler = handleError

// 挂载后绑定音频事件
onMounted(() => {
  if (audioRef.value) {
    audioRef.value.addEventListener('timeupdate', timeUpdateHandler)
    audioRef.value.addEventListener('loadedmetadata', loadedMetadataHandler)
    audioRef.value.addEventListener('ended', endedHandler)
    audioRef.value.addEventListener('error', errorHandler)
    
    if (playerStore.isPlaying && audioRef.value.src && audioRef.value.paused) {
      playAudio()
    }
  }
  
  userStore.checkLoginStatus()
})

// 卸载前移除事件监听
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
  <div class="app" @touchstart="handleTouchStart" @touchend="handleTouchEnd">
    <audio ref="audioRef" style="display: none"></audio>
    <Sidebar :is-open="sidebarOpen" @close="sidebarOpen = false" />
    <div class="main-content">
      <header v-if="showHeader" class="header">
        <div class="header-left">
          <button class="menu-button" @click="toggleSidebar">
            <Menu class="menu-icon" />
          </button>
          <h1 class="logo" @click="router.push('/')">Music</h1>
        </div>
        <div class="header-actions">
          <div class="search-box" @click="handleSearch">
            <Search class="search-icon" />
            <span class="search-placeholder">搜索歌曲、歌手...</span>
          </div>
          <button v-if="userStore.isLoggedIn" class="user-btn" @click="handleProfile">
            <img v-if="userStore.profile?.avatarUrl" :src="userStore.profile.avatarUrl" alt="avatar" class="user-avatar" />
            <span v-else>我的</span>
          </button>
          <button v-else class="login-btn" @click="handleLogin">
            <span>登录</span>
          </button>
        </div>
      </header>
      <RouterView v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
    </div>
    <MiniPlayer v-if="!isPlayerPage && !isLoginPage" />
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

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-button {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.2s ease;
}

.menu-button:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: scale(1.05);
}

.menu-button:active {
  transform: scale(0.95);
}

.menu-icon {
  width: 20px;
  height: 20px;
  fill: #fff;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  font-size: 20px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  cursor: pointer;
}

.nav-item {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: color 0.2s ease;
  padding: 4px 8px;
}

.nav-item:hover {
  color: #fff;
}

.nav-item:active {
  color: rgba(255, 255, 255, 0.5);
}

.search-box {
  max-width: 280px;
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

.user-btn,
.login-btn {
  padding: 9px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.user-btn:hover,
.login-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.user-btn:active,
.login-btn:active {
  transform: scale(0.98);
}

.user-btn {
  padding: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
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
