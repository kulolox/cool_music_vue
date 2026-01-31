<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { VideoPlay } from '@element-plus/icons-vue'
import { musicApi } from '../services/musicApi'
import { usePlayerStore } from '../stores/player'
import type { Song, Playlist } from '../types/music'

const router = useRouter()
const playerStore = usePlayerStore()

const recommendedSongs = ref<Song[]>([])
const playlists = ref<Playlist[]>([])
const newSongs = ref<Song[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const [rec, pl, newS] = await Promise.all([
      musicApi.getRecommendedSongs(),
      musicApi.getPlaylists(),
      musicApi.getNewSongs(),
    ])
    recommendedSongs.value = rec
    playlists.value = pl
    newSongs.value = newS
  } catch (error) {
    console.error('Failed to load data:', error)
  } finally {
    loading.value = false
  }
})

function playSong(song: Song) {
  playerStore.setSong(song, recommendedSongs.value)
  router.push(`/player/${song.id}`)
}

function viewPlaylist(playlist: Playlist) {
  router.push(`/playlist/${playlist.id}`)
}
</script>

<template>
  <div class="home">
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else>
      <section class="section">
        <h2 class="section-title">推荐歌单</h2>
        <div class="playlist-scroll">
          <div
            v-for="playlist in playlists"
            :key="playlist.id"
            class="playlist-card"
            @click="viewPlaylist(playlist)"
          >
            <img :src="playlist.cover" alt="cover" class="playlist-cover" />
            <div class="playlist-info">
              <div class="playlist-name">{{ playlist.name }}</div>
              <div class="playlist-count">{{ playlist.songCount }}首</div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">热门推荐</h2>
        <div class="song-list">
          <div
            v-for="(song, index) in recommendedSongs.slice(0, 5)"
            :key="song.id"
            class="song-item"
            @click="playSong(song)"
          >
            <div class="song-rank">
              <span>{{ index + 1 }}</span>
            </div>
            <img :src="song.cover" alt="cover" class="song-cover" />
            <div class="song-info">
              <div class="song-name">{{ song.name }}</div>
              <div class="song-artist">{{ song.artist }}</div>
            </div>
            <button class="play-btn">
              <VideoPlay />
            </button>
          </div>
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">新歌速递</h2>
        <div class="new-songs-grid">
          <div
            v-for="song in newSongs"
            :key="song.id"
            class="new-song-card"
            @click="playSong(song)"
          >
            <img :src="song.cover" alt="cover" class="new-song-cover" />
            <div class="new-song-info">
              <div class="new-song-name">{{ song.name }}</div>
              <div class="new-song-artist">{{ song.artist }}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.home {
  padding: 16px 12px;
}

.loading {
  text-align: center;
  padding: 60px 0;
  color: rgba(255, 255, 255, 0.5);
  font-size: 15px;
}

.section {
  margin-bottom: 28px;
}

.section-title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 14px;
  color: #fff;
  letter-spacing: -0.3px;
}

.playlist-scroll {
  display: flex;
  gap: 14px;
  overflow-x: auto;
  padding: 2px 4px 4px 0;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
}

.playlist-scroll::-webkit-scrollbar {
  display: none;
}

.playlist-card {
  min-width: 150px;
  width: 150px;
  flex-shrink: 0;
  scroll-snap-align: start;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.playlist-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.5));
  pointer-events: none;
}

.playlist-card:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.15);
  transform: translateY(-3px) scale(1.02);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}

.playlist-card:active {
  transform: scale(0.97);
}

.playlist-cover {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  display: block;
}

.playlist-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 40px 12px 10px;
  background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.6) 100%);
}

.playlist-name {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: -0.2px;
  line-height: 1.3;
}

.playlist-count {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}

.song-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.song-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.song-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.song-item:active {
  background: rgba(255, 255, 255, 0.12);
  transform: scale(0.99);
}

.song-rank {
  width: 26px;
  font-size: 17px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.5);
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
  font-size: 16px;
  font-weight: 500;
  color: #fff;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: -0.3px;
}

.song-artist {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 400;
}

.play-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px);
  color: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 0;

  &:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: scale(1.06);
  }

  &:active {
    transform: scale(0.94);
  }

  :deep(svg) {
    width: 16px;
    height: 16px;
  }
}

.new-songs-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.new-song-card {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
}

.new-song-card:hover {
  background: rgba(255, 255, 255, 0.08);
}

.new-song-card:active {
  transform: scale(0.97);
}

.new-song-cover {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  display: block;
  background: rgba(255, 255, 255, 0.05);
}

.new-song-info {
  padding: 11px;
}

.new-song-name {
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  margin-bottom: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: -0.2px;
}

.new-song-artist {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 400;
}
</style>
