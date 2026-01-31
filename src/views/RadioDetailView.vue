<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { musicApi } from '../services/musicApi'

const router = useRouter()
const route = useRoute()

interface RadioInfo {
  id: number
  name: string
  picUrl: string
  desc: string
  programCount: number
  subCount: number
  playCount: number
  dj: {
    nickname: string
    avatarUrl: string
  }
}

interface Program {
  id: number
  name: string
  description: string
  duration: number
  createTime: number
  listenerCount: number
}

const radioInfo = ref<RadioInfo | null>(null)
const programs = ref<Program[]>([])
const loading = ref(true)

onMounted(() => {
  const radioId = route.params.id as string
  fetchRadioDetail(radioId)
})

async function fetchRadioDetail(radioId: string) {
  try {
    loading.value = true
    const data = await musicApi.getRadioPrograms(radioId)
    if (data) {
      programs.value = (data.programs || []).map((item: any) => ({
        id: item.id,
        name: item.name,
        description: item.description || '',
        duration: item.duration,
        createTime: item.createTime,
        listenerCount: item.listenerCount || 0
      }))
      
      if (data.programs && data.programs.length > 0) {
        radioInfo.value = {
          id: data.programs[0].radio?.id || parseInt(radioId),
          name: data.programs[0].radio?.name || '',
          picUrl: data.programs[0].radio?.picUrl || '',
          desc: data.programs[0].radio?.desc || '',
          programCount: data.programs[0].radio?.programCount || 0,
          subCount: data.programs[0].radio?.subCount || 0,
          playCount: data.programs[0].radio?.playCount || 0,
          dj: {
            nickname: data.programs[0].radio?.dj?.nickname || '',
            avatarUrl: data.programs[0].radio?.dj?.avatarUrl || ''
          }
        }
      }
    }
  } catch (error) {
    console.error('Failed to fetch radio detail:', error)
  } finally {
    loading.value = false
  }
}

function handleProgramClick(programId: number) {
  console.log('Play program:', programId)
}

function goBack() {
  router.back()
}

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  return `${date.getMonth() + 1}/${date.getDate()}`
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
  <div class="radio-detail-page">
    <div class="nav-bar">
      <button class="back-button" @click="goBack">
        <el-icon class="back-icon"><ArrowLeft /></el-icon>
      </button>
      <h1 class="nav-title">电台节目</h1>
    </div>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
    </div>
    
    <div v-else-if="radioInfo" class="radio-detail">
      <div class="radio-header">
        <img :src="radioInfo.picUrl" :alt="radioInfo.name" class="radio-cover" />
        <div class="radio-header-info">
          <h2 class="radio-name">{{ radioInfo.name }}</h2>
          <p class="radio-dj">{{ radioInfo.dj.nickname }}</p>
          <p class="radio-desc">{{ radioInfo.desc }}</p>
          <div class="radio-stats">
            <span class="stat-item">
              <span class="stat-value">{{ formatNumber(radioInfo.playCount) }}</span>
              <span class="stat-label">播放</span>
            </span>
            <span class="stat-item">
              <span class="stat-value">{{ formatNumber(radioInfo.subCount) }}</span>
              <span class="stat-label">订阅</span>
            </span>
            <span class="stat-item">
              <span class="stat-value">{{ radioInfo.programCount }}</span>
              <span class="stat-label">节目</span>
            </span>
          </div>
        </div>
      </div>
      
      <div class="programs-section">
        <h3 class="section-title">全部节目</h3>
        <div class="programs-list">
          <div 
            v-for="program in programs" 
            :key="program.id" 
            class="program-item"
            @click="handleProgramClick(program.id)"
          >
            <div class="program-cover">
              <img :src="radioInfo.picUrl" :alt="program.name" class="program-image" />
            </div>
            <div class="program-info">
              <h4 class="program-name">{{ program.name }}</h4>
              <p class="program-desc">{{ program.description }}</p>
              <div class="program-meta">
                <span class="program-time">{{ formatTime(program.createTime) }}</span>
                <span class="program-duration">{{ formatDuration(program.duration) }}</span>
              </div>
            </div>
            <button class="play-button">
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
.radio-detail-page {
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

.radio-detail {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.radio-header {
  display: flex;
  gap: 20px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border-radius: 20px;
}

.radio-cover {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  border-radius: 16px;
  object-fit: cover;
}

.radio-header-info {
  flex: 1;
  min-width: 0;
}

.radio-name {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 8px 0;
}

.radio-dj {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin: 0 0 8px 0;
}

.radio-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0 0 16px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.radio-stats {
  display: flex;
  gap: 24px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.programs-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.programs-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.program-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.program-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(4px);
}

.program-item:active {
  transform: translateX(2px);
}

.program-cover {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
}

.program-image {
  width: 100%;
  height: 100%;
  border-radius: 10px;
  object-fit: cover;
}

.program-info {
  flex: 1;
  min-width: 0;
}

.program-name {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 6px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.program-desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.program-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.program-time,
.program-duration {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.4);
}

.play-button {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.play-button:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.play-button:active {
  transform: scale(0.95);
}

.play-button svg {
  width: 18px;
  height: 18px;
  fill: #fff;
  margin-left: 2px;
}
</style>
