<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePlayerStore } from '../stores/player'
import { musicApi } from '../services/musicApi'

const router = useRouter()
const route = useRoute()
const playerStore = usePlayerStore()

const albumId = computed(() => route.params.id as string)

interface AlbumDetail {
  id: number
  name: string
  picUrl: string
  artist: {
    id: number
    name: string
    picUrl: string
  }
  publishTime: number
  description: string
  size: number
}

const albumDetail = ref<AlbumDetail | null>(null)
const songs = ref<any[]>([])
const loading = ref(true)

async function fetchAlbumData() {
  if (!albumId.value) return
  
  try {
    loading.value = true
    const data = await musicApi.getAlbumDetail(albumId.value)
    
    if (data) {
      albumDetail.value = {
        id: data.album.id,
        name: data.album.name,
        picUrl: data.album.picUrl,
        artist: data.album.artists[0],
        publishTime: data.album.publishTime,
        description: data.album.description,
        size: data.album.size
      }
      songs.value = data.songs
    }
  } catch (error) {
    console.error('Failed to fetch album data:', error)
  } finally {
    loading.value = false
  }
}

async function playSong(song: any) {
  playerStore.playSong(song)
  router.push(`/player/${song.id}`)
}

async function playAll() {
  if (songs.value.length > 0) {
    playerStore.setPlaylist(songs.value)
    playerStore.playSong(songs.value[0])
    router.push(`/player/${songs.value[0].id}`)
  }
}

function handleArtistClick(artistId: number) {
  router.push(`/artist/${artistId}`)
}

onMounted(() => {
  fetchAlbumData()
})

function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}
</script>

<template>
  <div class="album-page">
    <button class="back-btn" @click="router.back()">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
      </svg>
    </button>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>

    <div v-else-if="albumDetail" class="album-content">
      <div class="album-header">
        <div class="album-cover-wrapper">
          <img :src="albumDetail.picUrl" :alt="albumDetail.name" class="album-cover" />
          <div class="cover-overlay"></div>
        </div>
        <div class="album-info">
          <div class="album-type">专辑</div>
          <h1 class="album-name">{{ albumDetail.name }}</h1>
          <div class="album-meta">
            <div class="artist-link" @click="handleArtistClick(albumDetail.artist.id)">
              <div class="artist-avatar">
                <img :src="albumDetail.artist.picUrl" :alt="albumDetail.artist.name" />
              </div>
              <span>{{ albumDetail.artist.name }}</span>
            </div>
            <span class="meta-separator">·</span>
            <span>{{ formatDate(albumDetail.publishTime) }}</span>
          </div>
          <div class="album-stats">
            <span class="album-size">{{ albumDetail.size }}首</span>
          </div>
          <p class="album-description" v-if="albumDetail.description">{{ albumDetail.description }}</p>
          <button class="play-all-btn" @click="playAll">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            播放全部
          </button>
        </div>
      </div>

      <div class="songs-section">
        <h2 class="section-title">歌曲列表</h2>
        <div v-if="songs.length === 0" class="empty-state">
          暂无歌曲
        </div>
        <div v-else class="songs-list">
          <div 
            v-for="(song, index) in songs" 
            :key="song.id" 
            class="song-item"
            @click="playSong(song)"
          >
            <div class="song-index">{{ index + 1 }}</div>
            <div class="song-info">
              <div class="song-name">{{ song.name }}</div>
            </div>
            <span class="song-duration">{{ formatDuration(song.duration) }}</span>
            <button class="play-btn">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.album-page {
  min-height: 100vh;
  padding: 20px;
  padding-bottom: 80px;
  position: relative;
}

.back-btn {
  position: fixed;
  top: 20px;
  left: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.3);
  border: none;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: rgba(0, 0, 0, 0.5);
}

.back-btn svg {
  width: 24px;
  height: 24px;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.album-header {
  display: flex;
  gap: 32px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.album-cover-wrapper {
  position: relative;
  width: 220px;
  height: 220px;
  flex-shrink: 0;
}

.album-cover {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  object-fit: cover;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.cover-overlay {
  position: absolute;
  inset: 0;
  border-radius: 12px;
  background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.1) 100%);
}

.album-info {
  flex: 1;
  min-width: 0;
  padding-top: 8px;
}

.album-type {
  display: inline-block;
  padding: 4px 12px;
  background: rgba(102, 126, 234, 0.2);
  border-radius: 12px;
  font-size: 12px;
  color: #667eea;
  margin-bottom: 16px;
}

.album-name {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 16px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.album-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.artist-link {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background 0.2s ease;
}

.artist-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.artist-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  overflow: hidden;
}

.artist-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.meta-separator {
  color: rgba(255, 255, 255, 0.3);
}

.album-stats {
  margin-bottom: 16px;
}

.album-size {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.album-description {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 24px 0;
  line-height: 1.6;
  max-width: 600px;
}

.play-all-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 16px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.play-all-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
}

.play-all-btn:active {
  transform: scale(0.98);
}

.play-all-btn svg {
  width: 18px;
  height: 18px;
}

.songs-section {
  margin-top: 40px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 20px 0;
}

.songs-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.song-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.song-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.song-index {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.4);
  width: 24px;
  text-align: center;
}

.song-item:hover .song-index {
  opacity: 0;
}

.song-info {
  flex: 1;
  min-width: 0;
}

.song-name {
  font-size: 14px;
  font-weight: 500;
  color: #fff;
}

.song-duration {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  min-width: 50px;
  text-align: right;
}

.play-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.song-item:hover .play-btn {
  display: flex;
}

.play-btn:hover {
  transform: scale(1.1);
}

.play-btn svg {
  width: 16px;
  height: 16px;
}

.empty-state {
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  padding: 40px 20px;
  font-size: 14px;
}
</style>
