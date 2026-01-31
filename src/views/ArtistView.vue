<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePlayerStore } from '../stores/player'
import { musicApi } from '../services/musicApi'

const router = useRouter()
const route = useRoute()
const playerStore = usePlayerStore()

const artistId = computed(() => route.params.id as string)

interface ArtistDetail {
  id: number
  name: string
  picUrl: string
  albumSize: number
  musicSize: number
  mvSize: number
  alias: string[]
  trans: string | null
  briefDesc: string
}

interface ArtistAlbum {
  id: number
  name: string
  picUrl: string
  publishTime: number
  size: number
  description: string
}

const artistDetail = ref<ArtistDetail | null>(null)
const albums = ref<ArtistAlbum[]>([])
const songs = ref<any[]>([])
const loading = ref(true)
const activeTab = ref<'songs' | 'albums'>('songs')

async function fetchArtistData() {
  if (!artistId.value) return
  
  try {
    loading.value = true
    
    const [detail, albumsData, songsData] = await Promise.all([
      musicApi.getArtistDetail(artistId.value),
      musicApi.getArtistAlbums(artistId.value),
      musicApi.getArtistSongs(artistId.value)
    ])
    
    artistDetail.value = detail
    albums.value = albumsData
    songs.value = songsData
  } catch (error) {
    console.error('Failed to fetch artist data:', error)
  } finally {
    loading.value = false
  }
}

async function playSong(song: any) {
  playerStore.playSong(song)
  router.push(`/player/${song.id}`)
}

function handleAlbumClick(albumId: number) {
  router.push(`/album/${albumId}`)
}

onMounted(() => {
  fetchArtistData()
})

function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}`
}
</script>

<template>
  <div class="artist-page">
    <button class="back-btn" @click="router.back()">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
      </svg>
    </button>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>

    <div v-else-if="artistDetail" class="artist-content">
      <div class="artist-header">
        <div class="artist-cover">
          <img :src="artistDetail.picUrl" :alt="artistDetail.name" class="cover-image" />
          <div class="cover-overlay"></div>
        </div>
        <div class="artist-info">
          <h1 class="artist-name">{{ artistDetail.name }}</h1>
          <p class="artist-alias">{{ artistDetail.alias?.join(' / ') || '' }}</p>
          <p class="artist-desc">{{ artistDetail.briefDesc }}</p>
          <div class="artist-stats">
            <div class="stat-item">
              <span class="stat-value">{{ artistDetail.musicSize }}</span>
              <span class="stat-label">歌曲</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ artistDetail.albumSize }}</span>
              <span class="stat-label">专辑</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ artistDetail.mvSize }}</span>
              <span class="stat-label">MV</span>
            </div>
          </div>
        </div>
      </div>

      <div class="artist-tabs">
        <div 
          class="tab-item" 
          :class="{ active: activeTab === 'songs' }"
          @click="activeTab = 'songs'"
        >
          热门歌曲
        </div>
        <div 
          class="tab-item" 
          :class="{ active: activeTab === 'albums' }"
          @click="activeTab = 'albums'"
        >
          专辑 ({{ albums.length }})
        </div>
      </div>

      <div class="tab-content">
        <div v-if="activeTab === 'songs'" class="songs-list">
          <div v-if="songs.length === 0" class="empty-state">
            暂无歌曲
          </div>
          <div 
            v-for="(song, index) in songs" 
            :key="song.id" 
            class="song-item"
            @click="playSong(song)"
          >
            <div class="song-index">{{ index + 1 }}</div>
            <div class="song-info">
              <div class="song-name">{{ song.name }}</div>
              <div class="song-meta">
                <span class="song-album">{{ song.album }}</span>
                <span class="song-format">{{ formatDuration(song.duration) }}</span>
              </div>
            </div>
            <button class="play-btn">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          </div>
        </div>

        <div v-else class="albums-grid">
          <div v-if="albums.length === 0" class="empty-state">
            暂无专辑
          </div>
          <div 
            v-for="album in albums" 
            :key="album.id" 
            class="album-card"
            @click="handleAlbumClick(album.id)"
          >
            <img :src="album.picUrl" :alt="album.name" class="album-cover" />
            <div class="album-info">
              <div class="album-name">{{ album.name }}</div>
              <div class="album-date">{{ formatDate(album.publishTime) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}
</script>

<style scoped>
.artist-page {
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

.artist-header {
  display: flex;
  gap: 24px;
  margin-bottom: 32px;
  flex-wrap: wrap;
}

.artist-cover {
  position: relative;
  width: 200px;
  height: 200px;
  flex-shrink: 0;
}

.cover-image {
  width: 100%;
  height: 100%;
  border-radius: 20px;
  object-fit: cover;
}

.cover-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.1) 100%);
  border-radius: 20px;
}

.artist-info {
  flex: 1;
  min-width: 0;
}

.artist-name {
  font-size: 32px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 8px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.artist-alias {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0 0 12px 0;
}

.artist-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin: 0 0 20px 0;
  line-height: 1.6;
  max-width: 600px;
}

.artist-stats {
  display: flex;
  gap: 32px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #fff;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.artist-tabs {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.tab-item {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  padding: 8px 0;
  position: relative;
  transition: color 0.2s ease;
}

.tab-item:hover {
  color: #fff;
}

.tab-item.active {
  color: #fff;
  font-weight: 500;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: -13px;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, #667eea, #764ba2);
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
  margin-bottom: 4px;
}

.song-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.song-album {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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

.albums-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

.album-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
}

.album-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

.album-cover {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}

.album-info {
  padding: 12px;
}

.album-name {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4px;
}

.album-date {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.empty-state {
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  padding: 40px 20px;
  font-size: 14px;
}
</style>
