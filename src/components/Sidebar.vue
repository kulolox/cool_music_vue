<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Menu, List, Histogram, Collection } from '@element-plus/icons-vue'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const router = useRouter()

const menuItems = [
  { 
    icon: List, 
    label: '排行榜', 
    path: '/ranking',
    description: '热门榜单'
  },
  { 
    icon: Histogram, 
    label: '电台', 
    path: '/radio',
    description: '精选播客'
  },
  { 
    icon: Collection, 
    label: '歌单', 
    path: '/songlist',
    description: '精选歌单'
  }
]

const socialLinks = [
  { name: '发现音乐', path: '/' },
  { name: '每日推荐', path: '/' },
  { name: '我的音乐', path: '/profile' }
]

function handleMenuClick(path: string) {
  router.push(path)
  emit('close')
}

function handleOverlayClick() {
  emit('close')
}
</script>

<template>
  <div class="sidebar-container">
    <Transition name="fade">
      <div v-if="isOpen" class="sidebar-overlay" @click="handleOverlayClick"></div>
    </Transition>
    
    <Transition name="slide">
      <div v-if="isOpen" class="sidebar">
        <div class="sidebar-header">
          <div class="logo">Music</div>
          <button class="close-button" @click="emit('close')">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="close-icon">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
            </svg>
          </button>
        </div>
        
        <div class="sidebar-content">
          <div class="menu-section">
            <h3 class="section-title">探索</h3>
            <div class="menu-list">
              <div 
                v-for="item in menuItems" 
                :key="item.path"
                class="menu-item"
                @click="handleMenuClick(item.path)"
              >
                <div class="menu-icon">
                  <component :is="item.icon" />
                </div>
                <div class="menu-info">
                  <span class="menu-label">{{ item.label }}</span>
                  <span class="menu-description">{{ item.description }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="menu-section">
            <h3 class="section-title">快捷访问</h3>
            <div class="social-links">
              <div 
                v-for="link in socialLinks" 
                :key="link.path"
                class="social-link"
                @click="handleMenuClick(link.path)"
              >
                {{ link.name }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.sidebar-container {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 2000;
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  pointer-events: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 320px;
  max-width: 85vw;
  background: linear-gradient(180deg, rgba(26, 26, 46, 0.98) 0%, rgba(22, 33, 62, 0.98) 100%);
  backdrop-filter: blur(20px);
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.3);
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.logo {
  font-size: 24px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.close-button {
  width: 36px;
  height: 36px;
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

.close-icon {
  width: 20px;
  height: 20px;
  fill: rgba(255, 255, 255, 0.7);
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.menu-section {
  margin-bottom: 28px;
}

.section-title {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 12px 0;
}

.menu-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(4px);
}

.menu-item:active {
  transform: translateX(2px);
}

.menu-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  flex-shrink: 0;
}

.menu-icon :deep(svg) {
  width: 20px;
  height: 20px;
  fill: #fff;
}

.menu-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.menu-label {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
}

.menu-description {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.social-links {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.social-link {
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 10px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
}

.social-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  transform: scale(1.02);
}

.social-link:active {
  transform: scale(0.98);
}

.sidebar-content::-webkit-scrollbar {
  width: 4px;
}

.sidebar-content::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-content::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

.sidebar-content::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>
