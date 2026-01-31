<script setup lang="ts">
import { useRouter } from 'vue-router'
import { VideoPlay, VideoPause } from '@element-plus/icons-vue'
import { usePlayerStore } from '../stores/player'

const router = useRouter()
const playerStore = usePlayerStore()

function handlePlayPause(e: Event) {
  e.stopPropagation()
  if (playerStore.isPlaying) {
    playerStore.pause()
  } else {
    playerStore.play()
  }
}

function handleClick() {
  if (playerStore.currentSong?.id) {
    router.push(`/player/${playerStore.currentSong.id}`)
  }
}
</script>

<template>
  <div v-if="playerStore.hasSong" class="mini-player" @click="handleClick">
    <img :src="playerStore.currentSong?.cover" alt="cover" class="mini-cover" />
    <div class="mini-info">
      <div class="mini-title">{{ playerStore.currentSong?.name }}</div>
      <div class="mini-artist">{{ playerStore.currentSong?.artist }}</div>
    </div>
    <button class="mini-play-btn" @click="handlePlayPause">
      <VideoPause v-if="playerStore.isPlaying" />
      <VideoPlay v-else />
    </button>
    <div class="mini-progress" :style="{ width: playerStore.progress + '%' }"></div>
  </div>
</template>

<style scoped>
.mini-player {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  padding: 12px 20px;
  background: rgba(26, 26, 46, 0.95);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 1000;
  cursor: pointer;
}

.mini-cover {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  object-fit: cover;
  pointer-events: none;
}

.mini-info {
  flex: 1;
  min-width: 0;
  pointer-events: none;
}

.mini-play-btn {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  z-index: 10;
}

.mini-play-btn:hover {
  transform: scale(1.06);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
}

.mini-play-btn:active {
  transform: scale(0.94);
}

.mini-play-btn :deep(svg) {
  width: 18px;
  height: 18px;
  margin-left: 1px;
  filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.2));
}

.mini-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-artist {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  pointer-events: none;
}
</style>
