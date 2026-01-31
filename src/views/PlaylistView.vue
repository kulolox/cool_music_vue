<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { VideoPlay, ArrowLeft, Star } from '@element-plus/icons-vue'
import { musicApi } from '../services/musicApi'
import { usePlayerStore } from '../stores/player'
import type { Song, Playlist } from '../types/music'

const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()

const playlist = ref<Playlist | null>(null)
const songs = ref<Song[]>([])
const loading = ref(true)
const error = ref('')
const isFavorited = ref(false)

const playlistId = computed(() => route.params.id as string)

function formatDuration(seconds: number | undefined): string {
  if (typeof seconds !== 'number' || isNaN(seconds) || seconds < 0) {
    return '0:00'
  }
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

onMounted(async () => {
  await loadPlaylistDetail()
})

async function loadPlaylistDetail() {
  loading.value = true
  error.value = ''
  
  try {
    const detail = await musicApi.getPlaylistDetail(playlistId.value)
    if (detail) {
      playlist.value = detail
      songs.value = detail.songs
    } else {
      error.value = '歌单加载失败'
    }
  } catch (err) {
    console.error('Failed to load playlist:', err)
    error.value = '加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

function playSong(song: Song, index: number) {
  playerStore.setSong(song, songs.value, index)
  router.push(`/player/${song.id}`)
}

function playAll() {
  if (songs.value.length > 0) {
    playerStore.setSong(songs.value[0]!, songs.value, 0)
  }
}

function goBack() {
  router.back()
}

function toggleFavorite() {
  isFavorited.value = !isFavorited.value
}
</script>

<template>
  <div class="playlist-detail">
    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else-if="error" class="error">
      <div class="error-content">
        <div class="error-message">{{ error }}</div>
        <button class="retry-btn" @click="loadPlaylistDetail">重试</button>
      </div>
    </div>
    
    <div v-else-if="playlist" class="content">
      <div class="top-bar">
        <button class="nav-btn back-btn" @click="goBack">
          <ArrowLeft />
        </button>
        <div class="top-title">{{ playlist.name }}</div>
        <div class="nav-actions">
          <button class="nav-btn" :class="{ active: isFavorited }" @click="toggleFavorite">
            <Star />
          </button>
        </div>
      </div>
      
      <div class="header-wrapper">
        <div class="header-section">
          <div class="playlist-header">
            <img :src="playlist.cover" alt="cover" class="playlist-cover-large" />
            <div class="playlist-meta">
              <h1 class="playlist-title">{{ playlist.name }}</h1>
              <p class="playlist-desc">{{ playlist.description }}</p>
              <div class="playlist-stats">
                <span>{{ songs.length }}首歌曲</span>
              </div>
            </div>
          </div>
          <button class="play-all-btn" @click="playAll">
            <VideoPlay />
            播放全部
          </button>
        </div>
      </div>
      
      <div class="songs-section">
        <div class="songs-list">
          <div
            v-for="(song, index) in songs"
            :key="song.id"
            class="song-card"
            @click="playSong(song, index)"
          >
            <div class="song-index">
              <span>{{ index + 1 }}</span>
            </div>
            <img :src="song.cover" alt="cover" class="song-cover" />
            <div class="song-info">
              <div class="song-name">{{ song.name }}</div>
              <div class="song-artist">{{ song.artist }}</div>
            </div>
            <div class="song-duration">
              {{ formatDuration(song.duration) }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.playlist-detail {
  min-height: 100vh;
  padding-bottom: 80px;
}

.loading {
  text-align: center;
  padding: 80px 20px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 15px;
}

.error {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  padding: 0 20px;
}

.error-content {
  text-align: center;
}

.error-message {
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 16px;
  font-size: 15px;
}

.retry-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.retry-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.retry-btn:active {
  transform: scale(0.97);
}

.content {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: rgba(26, 26, 46, 0.95);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
}

.nav-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 0;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: scale(1.05);
}

.nav-btn:active {
  transform: scale(0.95);
}

.nav-btn.active {
  color: #fbbf24;
  background: rgba(251, 191, 36, 0.15);
}

.nav-btn :deep(svg) {
  width: 18px;
  height: 18px;
}

.top-title {
  flex: 1;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  padding: 0 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: -0.2px;
}

.nav-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.header-wrapper {
  position: relative;
  z-index: 50;
  padding-top: 56px;
}

.header-section {
  background: linear-gradient(180deg, rgba(102, 126, 234, 0.2) 0%, rgba(26, 26, 46, 0.9) 100%);
  padding: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.playlist-header {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.playlist-cover-large {
  width: 120px;
  height: 120px;
  border-radius: 12px;
  object-fit: cover;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

.playlist-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.playlist-title {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 6px;
  line-height: 1.3;
  letter-spacing: -0.3px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.playlist-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 8px;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.playlist-stats {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 500;
}

.play-all-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 14px;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.play-all-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.play-all-btn:active {
  transform: scale(0.98);
}

.play-all-btn :deep(svg) {
  width: 18px;
  height: 18px;
}

.songs-section {
  padding: 20px 16px 80px;
}

.songs-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.song-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.song-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateX(2px);
}

.song-card:active {
  background: rgba(255, 255, 255, 0.12);
  transform: scale(0.99);
}

.song-index {
  width: 28px;
  font-size: 16px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.4);
  text-align: center;
  font-feature-settings: 'tnum';
}

.song-cover {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.05);
}

.song-info {
  flex: 1;
  min-width: 0;
}

.song-name {
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: -0.2px;
}

.song-artist {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 400;
}

.song-duration {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  font-weight: 500;
  font-feature-settings: 'tnum';
}
</style>
