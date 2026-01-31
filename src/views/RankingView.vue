<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { musicApi } from '../services/musicApi'
import { ArrowLeft } from '@element-plus/icons-vue'

const router = useRouter()

function goBack() {
  router.back()
}

interface RankingItem {
  id: number
  name: string
  coverImgUrl: string
  updateFrequency: string
  trackCount: number
  playCount: number
  description: string
}

const rankings = ref<RankingItem[]>([])
const loading = ref(true)

async function fetchRankings() {
  try {
    loading.value = true
    const data = await musicApi.getRankingLists()
    
    rankings.value = data.map((item: any) => ({
      id: item.id,
      name: item.name,
      coverImgUrl: item.coverImgUrl,
      updateFrequency: item.updateFrequency || '',
      trackCount: item.trackCount || 0,
      playCount: item.playCount || 0,
      description: item.description || ''
    }))
  } catch (error) {
    console.error('Failed to fetch rankings:', error)
  } finally {
    loading.value = false
  }
}

function handleRankingClick(rankingId: number) {
  router.push(`/playlist/${rankingId}`)
}

onMounted(() => {
  fetchRankings()
})
</script>

<template>
  <div class="ranking-page">
    <div class="nav-bar">
      <button class="back-button" @click="goBack">
        <el-icon class="back-icon"><ArrowLeft /></el-icon>
      </button>
      <h1 class="nav-title">排行榜</h1>
    </div>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>
    
    <div v-else class="rankings-list">
      <div 
        v-for="ranking in rankings" 
        :key="ranking.id" 
        class="ranking-card"
        @click="handleRankingClick(ranking.id)"
      >
        <div class="ranking-cover">
          <img :src="ranking.coverImgUrl" :alt="ranking.name" class="cover-image" />
          <div class="ranking-index">{{ rankings.indexOf(ranking) + 1 }}</div>
        </div>
        <div class="ranking-info">
          <h2 class="ranking-name">{{ ranking.name }}</h2>
          <p class="ranking-update">{{ ranking.updateFrequency }}</p>
          <div class="ranking-stats">
            <span class="play-count">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="play-icon">
                <path d="M8 5v14l11-7z" />
              </svg>
              {{ formatNumber(ranking.playCount) }}
            </span>
            <span class="track-count">{{ ranking.trackCount }}首</span>
          </div>
        </div>
        <div class="ranking-arrow">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="arrow-icon">
            <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
function formatNumber(num: number): string {
  if (num >= 100000000) {
    return (num / 100000000).toFixed(1) + '亿'
  } else if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toString()
}
</script>

<style scoped>
.ranking-page {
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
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

.rankings-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ranking-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ranking-card:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(4px);
}

.ranking-card:active {
  transform: translateX(2px);
}

.ranking-cover {
  position: relative;
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.cover-image {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  object-fit: cover;
}

.ranking-index {
  position: absolute;
  top: -4px;
  left: -4px;
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
}

.ranking-info {
  flex: 1;
  min-width: 0;
}

.ranking-name {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 6px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ranking-update {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0 0 8px 0;
}

.ranking-stats {
  display: flex;
  align-items: center;
  gap: 16px;
}

.play-count,
.track-count {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  display: flex;
  align-items: center;
  gap: 4px;
}

.play-icon {
  width: 14px;
  height: 14px;
  fill: rgba(255, 255, 255, 0.6);
}

.ranking-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.2s ease;
}

.ranking-card:hover .ranking-arrow {
  background: rgba(102, 126, 234, 0.2);
}

.arrow-icon {
  width: 20px;
  height: 20px;
  fill: rgba(255, 255, 255, 0.6);
}
</style>
