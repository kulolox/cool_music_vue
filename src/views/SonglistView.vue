<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, VideoPlay } from '@element-plus/icons-vue'
import { musicApi } from '../services/musicApi'

const router = useRouter()

interface Category {
  name: string
  hot?: boolean
}

interface PlaylistItem {
  id: number
  name: string
  coverImgUrl: string
  description?: string
  trackCount: number
  playCount: number
  creator?: {
    nickname: string
  }
}

const categories = ref<Category[]>([])
const hotCategories = ref<Category[]>([])
const currentCat = ref('全部')
const playlists = ref<PlaylistItem[]>([])
const loading = ref(true)
const loadingMore = ref(false)
const hasMore = ref(true)
const offset = ref(0)
const pageSize = 20
const showCategoryModal = ref(false)
const sentinel = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

onMounted(async () => {
  await fetchCategories()
  await fetchHotCategories()
  await fetchPlaylists()
  await nextTick()
  setupIntersectionObserver()
})

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
})

async function fetchCategories() {
  try {
    const data = await musicApi.getCatlist()
    const allCat = { name: '全部', hot: false }
    categories.value = [allCat, ...data]
  } catch (error) {
    console.error('Failed to fetch categories:', error)
  }
}

async function fetchHotCategories() {
  try {
    const data = await musicApi.getHotCatlist()
    hotCategories.value = data.map((item: any) => ({
      name: item.name,
      hot: true
    }))
  } catch (error) {
    console.error('Failed to fetch hot categories:', error)
  }
}

async function fetchPlaylists(isLoadMore = false) {
  try {
    if (!isLoadMore) {
      loading.value = true
      offset.value = 0
    } else {
      loadingMore.value = true
    }

    const data = await musicApi.getAlbumList(pageSize, currentCat.value, offset.value, 'hot')
    
    console.log('Fetched playlists:', data.length, 'items, total:', playlists.value.length + data.length)
    
    if (isLoadMore) {
      playlists.value.push(...data)
    } else {
      playlists.value = data
    }

    offset.value += data.length
    hasMore.value = data.length === pageSize
    
    console.log('Has more:', hasMore.value, 'Offset:', offset.value)
  } catch (error) {
    console.error('Failed to fetch playlists:', error)
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

function handleCategoryChange(cat: string) {
  currentCat.value = cat
  offset.value = 0
  playlists.value = []
  hasMore.value = true
  showCategoryModal.value = false
  fetchPlaylists()
}

function handlePlaylistClick(playlist: PlaylistItem) {
  router.push(`/playlist/${playlist.id}`)
}

function handlePlaylistClickWithPlay(playlist: PlaylistItem, event: Event) {
  event.stopPropagation()
  router.push(`/playlist/${playlist.id}`)
}

function goBack() {
  router.back()
}

function formatNumber(num: number): string {
  if (num >= 100000000) {
    return (num / 100000000).toFixed(1) + '亿'
  } else if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toString()
}

function loadMore() {
  if (!loadingMore.value && hasMore.value) {
    fetchPlaylists(true)
  }
}

function setupIntersectionObserver() {
  if (observer) {
    observer.disconnect()
  }
  
  console.log('Setting up observer, hasMore:', hasMore.value, 'loadingMore:', loadingMore.value)
  
  if (sentinel.value && hasMore.value) {
    observer = new IntersectionObserver((entries) => {
      const entry = entries[0]
      console.log('Observer triggered, isIntersecting:', entry?.isIntersecting, 'loadingMore:', loadingMore.value, 'hasMore:', hasMore.value)
      if (entry?.isIntersecting && !loadingMore.value && hasMore.value) {
        fetchPlaylists(true)
      }
    }, {
      rootMargin: '100px'
    })

    observer.observe(sentinel.value)
    console.log('Observer attached to sentinel')
  } else {
    console.log('Cannot setup observer - sentinel:', !!sentinel.value, 'hasMore:', hasMore.value)
  }
}
</script>

<template>
  <div class="songlist-page">
  <div class="nav-bar">
    <button class="back-button" @click="goBack">
      <el-icon class="back-icon"><ArrowLeft /></el-icon>
    </button>
    <h1 class="nav-title">歌单</h1>
    <button class="filter-button" @click="showCategoryModal = true">
      {{ currentCat }}
    </button>
  </div>
  
  <div class="content">
    <div class="playlists-section">
      <h3 class="section-title">
        {{ currentCat }}歌单
        <span class="count">({{ playlists.length }})</span>
      </h3>
      
      <div v-if="loading && playlists.length === 0" class="loading">
        <div class="spinner"></div>
      </div>
      
      <div v-else class="playlists-grid">
          <div
            v-for="playlist in playlists"
            :key="playlist.id"
            class="playlist-card"
            @click="handlePlaylistClick(playlist)"
          >
            <div class="playlist-cover">
              <img :src="playlist.coverImgUrl" :alt="playlist.name" class="cover-image" />
              <div class="play-overlay" @click="handlePlaylistClickWithPlay(playlist, $event)">
                <VideoPlay class="play-icon" />
              </div>
              <div class="play-count">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="play-count-icon">
                  <path d="M8 5v14l11-7z" />
                </svg>
                {{ formatNumber(playlist.playCount) }}
              </div>
            </div>
            <div class="playlist-info">
              <h3 class="playlist-name">{{ playlist.name }}</h3>
              <p v-if="playlist.creator" class="playlist-creator">{{ playlist.creator.nickname }}</p>
              <p class="playlist-count">{{ formatNumber(playlist.trackCount) }}首</p>
            </div>
          </div>
        </div>

        <div ref="sentinel" v-if="hasMore && playlists.length > 0" class="sentinel"></div>

        <div v-if="loadingMore" class="loading-more">
          <div class="spinner-small"></div>
          <span>加载中...</span>
        </div>

        <div v-if="!hasMore && playlists.length > 0" class="no-more">
          <p>没有更多了</p>
        </div>

        <div v-if="!loading && playlists.length === 0" class="empty">
          <p>暂无歌单</p>
        </div>
    </div>
  </div>

  <Transition name="fade">
    <div v-if="showCategoryModal" class="modal-overlay" @click="showCategoryModal = false"></div>
  </Transition>

  <Transition name="slide-up">
    <div v-if="showCategoryModal" class="category-modal">
      <div class="modal-header">
        <h2 class="modal-title">选择分类</h2>
        <button class="close-button" @click="showCategoryModal = false">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="close-icon">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
          </svg>
        </button>
      </div>

      <div class="modal-content">
        <div v-if="hotCategories.length > 0" class="hot-section">
          <h3 class="modal-section-title">热门分类</h3>
          <div class="hot-chips">
            <button
              v-for="cat in hotCategories"
              :key="cat.name"
              class="hot-chip"
              :class="{ active: currentCat === cat.name }"
              @click="handleCategoryChange(cat.name)"
            >
              {{ cat.name }}
            </button>
          </div>
        </div>

        <div v-if="categories.length > 0" class="all-section">
          <h3 class="modal-section-title">全部分类</h3>
          <div class="all-grid">
            <button
              v-for="cat in categories"
              :key="cat.name"
              class="all-item"
              :class="{ active: currentCat === cat.name }"
              @click="handleCategoryChange(cat.name)"
            >
              {{ cat.name }}
            </button>
          </div>
        </div>
       </div>
    </div>
  </Transition>
  </div>
</template>

<style scoped>
.songlist-page {
  min-height: 100vh;
  padding: 20px;
  padding-bottom: 80px;
}

.nav-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
  margin-bottom: 20px;
}

.back-button {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateX(-2px);
}

.back-button:active {
  transform: translateX(0);
}

.back-icon {
  color: #fff;
  font-size: 20px;
}

.nav-title {
  font-size: 22px;
  font-weight: 700;
  color: #fff;
  margin: 0;
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.filter-button {
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.filter-button:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(102, 126, 234, 0.4);
  transform: scale(1.02);
}

.filter-button:active {
  transform: scale(0.98);
}

.content {
  display: flex;
  flex-direction: column;
}

.playlists-section {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.count {
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  font-weight: 500;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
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

.playlists-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
}

.playlist-card {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.playlist-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.12);
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

.playlist-card:active {
  transform: translateY(-2px);
}

.playlist-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.playlist-card:hover .cover-image {
  transform: scale(1.05);
}

.play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.playlist-card:hover .play-overlay {
  opacity: 1;
}

.play-icon {
  width: 48px;
  height: 48px;
  color: #fff;
}

.play-count {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 8px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.play-count-icon {
  width: 12px;
  height: 12px;
  fill: #fff;
}

.playlist-info {
  padding: 12px;
}

.playlist-name {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 6px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.3;
}

.playlist-creator {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 4px 0;
}

.playlist-count {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0;
}

.loading-more {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 24px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
}

.spinner-small {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.sentinel {
  height: 20px;
  width: 100%;
}

.no-more {
  text-align: center;
  padding: 24px;
  color: rgba(255, 255, 255, 0.4);
  font-size: 14px;
}

.empty {
  text-align: center;
  padding: 60px 20px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 15px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  z-index: 1000;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
}

.category-modal {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(180deg, rgba(26, 26, 46, 0.98) 0%, rgba(18, 18, 32, 0.98) 100%);
  backdrop-filter: blur(30px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px 24px 0 0;
  z-index: 1001;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.4);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  margin: 0;
}

.close-button {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-button:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: rotate(90deg);
}

.close-button:active {
  transform: rotate(90deg) scale(0.95);
}

.close-icon {
  width: 20px;
  height: 20px;
  fill: rgba(255, 255, 255, 0.7);
}

.modal-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px 32px;
}

.modal-content::-webkit-scrollbar {
  width: 4px;
}

.modal-content::-webkit-scrollbar-track {
  background: transparent;
}

.modal-content::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

.modal-content::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

.hot-section,
.all-section {
  margin-bottom: 28px;
}

.hot-section:last-child,
.all-section:last-child {
  margin-bottom: 0;
}

.modal-section-title {
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 14px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.hot-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hot-chip {
  padding: 10px 18px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.hot-chip:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(102, 126, 234, 0.3);
  transform: translateY(-2px);
}

.hot-chip:active {
  transform: translateY(0);
}

.hot-chip.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.all-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 10px;
}

.all-item {
  padding: 12px 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
}

.all-item:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(102, 126, 234, 0.3);
  transform: translateY(-2px);
}

.all-item:active {
  transform: translateY(0);
}

.all-item.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
  color: #fff;
}
</style>
