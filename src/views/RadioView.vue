<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { musicApi } from '../services/musicApi'

const router = useRouter()

interface RadioItem {
  id: number
  name: string
  picUrl: string
  programCount: number
  subCount: number
  playCount: number
  category: string
  dj: {
    nickname: string
    avatarUrl: string
  }
}

const radios = ref<RadioItem[]>([])
const loading = ref(true)

onMounted(() => {
  fetchRadios()
})

async function fetchRadios() {
  try {
    loading.value = true
    const data = await musicApi.getRecommendedRadios()
    radios.value = data.map((item: any) => ({
      id: item.id,
      name: item.name,
      picUrl: item.picUrl,
      programCount: item.programCount,
      subCount: item.subCount,
      playCount: item.playCount,
      category: item.category,
      dj: {
        nickname: item.dj?.nickname || '',  
        avatarUrl: item.dj?.avatarUrl || ''
      }
    }))
  } catch (error) {
    console.error('Failed to fetch radios:', error)
  } finally {
    loading.value = false
  }
}

function handleRadioClick(radioId: number) {
  router.push(`/radio/${radioId}`)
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
</script>

<template>
  <div class="radio-page">
    <div class="nav-bar">
      <button class="back-button" @click="goBack">
        <el-icon class="back-icon"><ArrowLeft /></el-icon>
      </button>
      <h1 class="nav-title">电台</h1>
    </div>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>
    
    <div v-else class="radios-list">
      <div 
        v-for="radio in radios" 
        :key="radio.id" 
        class="radio-card"
        @click="handleRadioClick(radio.id)"
      >
        <div class="radio-cover">
          <img :src="radio.picUrl" :alt="radio.name" class="cover-image" />
        </div>
        <div class="radio-info">
          <h2 class="radio-name">{{ radio.name }}</h2>
          <p class="radio-dj">{{ radio.dj.nickname }}</p>
          <p class="radio-category">{{ radio.category }}</p>
          <div class="radio-stats">
            <span class="play-count">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="play-icon">
                <path d="M8 5v14l11-7z" />
              </svg>
              {{ formatNumber(radio.playCount) }}
            </span>
            <span class="program-count">{{ radio.programCount }}期</span>
          </div>
        </div>
        <div class="radio-arrow">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="arrow-icon">
            <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.radio-page {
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

.radios-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.radio-card {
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

.radio-card:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(4px);
}

.radio-card:active {
  transform: translateX(2px);
}

.radio-cover {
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

.radio-info {
  flex: 1;
  min-width: 0;
}

.radio-name {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 4px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.radio-dj {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 4px 0;
}

.radio-category {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.4);
  margin: 0 0 8px 0;
}

.radio-stats {
  display: flex;
  align-items: center;
  gap: 16px;
}

.play-count,
.program-count {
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

.radio-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.2s ease;
}

.radio-card:hover .radio-arrow {
  background: rgba(102, 126, 234, 0.2);
}

.arrow-icon {
  width: 20px;
  height: 20px;
  fill: rgba(255, 255, 255, 0.6);
}
</style>
