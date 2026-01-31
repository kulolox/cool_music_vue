<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, VideoPlay } from '@element-plus/icons-vue'
import { musicApi } from '../services/musicApi'
import { usePlayerStore } from '../stores/player'
import type { Song } from '../types/music'

const router = useRouter()
const playerStore = usePlayerStore()

const searchQuery = ref('')
const results = ref<Song[]>([])
const searching = ref(false)
const showResults = ref(false)
const activeTab = ref<'songs' | 'artists'>('songs')

onMounted(() => {
  const savedQuery = localStorage.getItem('lastSearch')
  if (savedQuery) {
    searchQuery.value = savedQuery
    performSearch()
  }
})

async function performSearch() {
  if (!searchQuery.value.trim()) {
    showResults.value = false
    return
  }

  searching.value = true
  showResults.value = true
  localStorage.setItem('lastSearch', searchQuery.value)

  try {
    results.value = await musicApi.searchSongs(searchQuery.value)
  } catch (error) {
    console.error('Search failed:', error)
    results.value = []
  } finally {
    searching.value = false
  }
}

function playSong(song: Song) {
  playerStore.setSong(song, results.value)
}

function clearSearch() {
  searchQuery.value = ''
  results.value = []
  showResults.value = false
}
</script>

<template>
  <div class="search">
    <div class="search-container">
      <div class="search-input-wrapper">
        <Search class="search-input-icon" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="搜索歌曲、歌手..."
          class="search-input"
          @keyup.enter="performSearch"
          @input="showResults = false"
        />
        <button v-if="searchQuery" class="clear-btn" @click="clearSearch">×</button>
      </div>
    </div>

    <div v-if="searching" class="loading">搜索中...</div>

    <div v-else-if="showResults && results.length > 0">
      <div class="tabs">
        <button
          :class="['tab', { active: activeTab === 'songs' }]"
          @click="activeTab = 'songs'"
        >
          歌曲
        </button>
        <button
          :class="['tab', { active: activeTab === 'artists' }]"
          @click="activeTab = 'artists'"
        >
          歌手
        </button>
      </div>

      <div v-if="activeTab === 'songs'" class="results">
        <div class="result-count">找到 {{ results.length }} 首歌曲</div>
        <div class="song-list">
          <div
            v-for="song in results"
            :key="song.id"
            class="song-item"
            @click="playSong(song)"
          >
            <img :src="song.cover" alt="cover" class="song-cover" />
            <div class="song-info">
              <div class="song-name">{{ song.name }}</div>
              <div class="song-artist">{{ song.artist }} · {{ song.album }}</div>
            </div>
            <button class="play-btn">
              <VideoPlay />
            </button>
          </div>
        </div>
      </div>

      <div v-else-if="activeTab === 'artists'" class="results">
        <div class="empty-state">歌手搜索功能开发中</div>
      </div>
    </div>

    <div v-else-if="showResults && results.length === 0" class="empty-state">
      <p>未找到相关歌曲</p>
      <p class="hint">请尝试其他关键词</p>
    </div>

    <div v-else class="search-empty">
      <Search class="search-empty-icon" />
      <p>搜索海量音乐</p>
      <p class="hint">输入关键词开始搜索</p>
    </div>
  </div>
</template>

<style scoped>
.search {
  padding: 20px;
  min-height: 100vh;
}

.search-container {
  position: sticky;
  top: 0;
  z-index: 50;
  margin-bottom: 20px;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.search-input-icon {
  width: 20px;
  height: 20px;
  color: rgba(255, 255, 255, 0.6);
}

.search-input {
  flex: 1;
  background: transparent;
  border: none;
  font-size: 16px;
  color: #fff;
  outline: none;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.clear-btn {
  width: 24px;
  height: 24px;
  border-radius: 12px;
  border: none;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.loading {
  text-align: center;
  padding: 40px;
  color: rgba(255, 255, 255, 0.6);
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.tab {
  flex: 1;
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
  color: #fff;
}

.results {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.result-count {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 16px;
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
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.song-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: scale(1.02);
}

.song-cover {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  object-fit: cover;
}

.song-info {
  flex: 1;
  min-width: 0;
}

.song-name {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.song-artist {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}

.play-btn {
  width: 36px;
  height: 36px;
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

.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: rgba(255, 255, 255, 0.6);
}

.empty-state p {
  font-size: 16px;
  margin-bottom: 8px;
}

.hint {
  font-size: 14px !important;
  color: rgba(255, 255, 255, 0.4) !important;
}

.search-empty {
  text-align: center;
  padding: 100px 20px;
}

.search-empty-icon {
  width: 64px;
  height: 64px;
  color: rgba(255, 255, 255, 0.3);
  margin-bottom: 20px;
}

.search-empty p {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 8px;
}
</style>
