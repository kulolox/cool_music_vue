<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loading = computed(() => userStore.loading)
const profile = computed(() => userStore.profile)
const playlists = computed(() => userStore.playlists)

async function handleLogout() {
  const success = await userStore.logout()
  if (success) {
    router.push('/')
  }
}

function handlePlaylistClick(playlistId: string) {
  router.push(`/playlist/${playlistId}`)
}

onMounted(async () => {
  await userStore.checkLoginStatus()
  if (!userStore.isLoggedIn) {
    router.push('/login')
  }
})
</script>

<template>
  <div class="user-profile">
    <div v-if="loading && !profile" class="loading">
      <div class="spinner"></div>
    </div>
    
    <div v-else-if="profile" class="profile-container">
      <div class="profile-header">
        <img :src="profile.avatarUrl" alt="avatar" class="avatar" />
        <div class="profile-info">
          <h1 class="nickname">{{ profile.nickname }}</h1>
          <p class="signature">{{ profile.signature }}</p>
          <div class="stats">
            <div class="stat-item">
              <span class="stat-value">{{ playlists.length }}</span>
              <span class="stat-label">歌单</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ profile.follows }}</span>
              <span class="stat-label">关注</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ profile.followeds }}</span>
              <span class="stat-label">粉丝</span>
            </div>
          </div>
        </div>
        <button class="logout-btn" @click="handleLogout">退出登录</button>
      </div>

      <div class="playlists-section">
        <h2 class="section-title">我的歌单</h2>
        <div class="playlists-grid">
          <div 
            v-for="playlist in playlists" 
            :key="playlist.id" 
            class="playlist-card"
            @click="handlePlaylistClick(playlist.id)"
          >
            <img :src="playlist.coverImgUrl" alt="cover" class="playlist-cover" />
            <div class="playlist-info">
              <div class="playlist-name">{{ playlist.name }}</div>
              <div class="playlist-count">{{ playlist.trackCount }}首</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="not-logged-in">
      <h2>未登录</h2>
      <button class="login-btn" @click="router.push('/login')">去登录</button>
    </div>
  </div>
</template>

<style scoped>
.user-profile {
  min-height: 100vh;
  padding: 20px;
  padding-bottom: 80px;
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

.profile-container {
  max-width: 800px;
  margin: 0 auto;
}

.profile-header {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid rgba(102, 126, 234, 0.3);
}

.profile-info {
  flex: 1;
}

.nickname {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 8px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.signature {
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 16px 0;
  font-size: 14px;
}

.stats {
  display: flex;
  gap: 32px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.logout-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.logout-btn:active {
  transform: scale(0.98);
}

.playlists-section {
  margin-top: 32px;
}

.section-title {
  font-size: 22px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 20px 0;
}

.playlists-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

.playlist-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
}

.playlist-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

.playlist-card:active {
  transform: translateY(-2px);
}

.playlist-cover {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}

.playlist-info {
  padding: 12px;
}

.playlist-name {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4px;
}

.playlist-count {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.not-logged-in {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 20px;
}

.not-logged-in h2 {
  color: rgba(255, 255, 255, 0.6);
  font-size: 20px;
  font-weight: 500;
}

.login-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.login-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.login-btn:active {
  transform: scale(0.98);
}
</style>
