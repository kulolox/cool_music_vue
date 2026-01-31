<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { VideoPlay, VideoPause, DArrowLeft, DArrowRight, ArrowLeft, Picture, Tickets } from '@element-plus/icons-vue'
import { usePlayerStore } from '../stores/player'
import { musicApi } from '../services/musicApi'
import type { Song } from '../types/music'

const router = useRouter()
const route = useRoute()
const playerStore = usePlayerStore()

// 歌词相关状态
const lyrics = ref<string[]>([])
const lyricTimes = ref<number[]>([])
const currentLyricIndex = ref(0)
const lyricsContainerRef = ref<HTMLDivElement | null>(null)
const showLyrics = ref(true)

// 进度条拖拽状态
const isDragging = ref(false)
const progressValue = ref(0)

// 格式化时间显示 (秒 -> mm:ss)
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const progressStyle = computed(() => ({
  width: isDragging.value ? `${progressValue.value}%` : `${playerStore.progress}%`
}))

const progressBackground = computed(() => {
  const progress = isDragging.value ? progressValue.value : playerStore.progress
  return `linear-gradient(90deg, #667eea 0%, #667eea ${progress}%, rgba(255,255,255,0.2) ${progress}%, rgba(255,255,255,0.2) 100%)`
})

// 根据播放时间高亮对应歌词
watch(
  () => playerStore.currentTime,
  (currentTime) => {
    if (!isDragging.value && lyrics.value.length > 0 && lyricTimes.value.length > 0) {
      let newIndex = 0
      for (let i = 0; i < lyricTimes.value.length; i++) {
        const lyricTime = lyricTimes.value[i]!
        if (currentTime >= lyricTime) {
          newIndex = i
        } else {
          break
        }
      }
      if (newIndex !== currentLyricIndex.value) {
        currentLyricIndex.value = newIndex
      }
    }
  }
)

// 加载歌曲歌词
async function loadLyrics() {
  if (playerStore.currentSong) {
    try {
      const lyricsText = await musicApi.getSongLyrics(playerStore.currentSong.id)
      const result = parseLyrics(lyricsText)
      lyrics.value = result.text
      lyricTimes.value = result.times
    } catch (error) {
      console.error('Failed to load lyrics:', error)
      lyrics.value = ['暂无歌词']
      lyricTimes.value = [0]
    }
  }
}

// 解析歌词文本和时间标签
function parseLyrics(text: string): { text: string[], times: number[] } {
  const lines = text.split('\n')
  const parsedLyrics: string[] = []
  const parsedTimes: number[] = []
  
  for (const line of lines) {
    const match = line.match(/\[(\d+):(\d+)(?:\.(\d+))?\](.*)/)
    if (match && match[1] && match[2] && match[4]) {
      const mins = parseInt(match[1])
      const secs = parseInt(match[2])
      const ms = match[3] ? parseInt(match[3]) / 1000 : 0
      const time = mins * 60 + secs + ms
      parsedLyrics.push(match[4].trim())
      parsedTimes.push(time)
    }
  }
  
  if (parsedLyrics.length === 0) {
    return { text: ['暂无歌词'], times: [0] }
  }
  
  return { text: parsedLyrics, times: parsedTimes }
}

// 处理进度条拖拽
function handleSeek(event: Event) {
  const target = event.target as HTMLInputElement
  progressValue.value = parseFloat(target.value)
  if (playerStore.duration > 0) {
    const seekTime = (progressValue.value / 100) * playerStore.duration
    playerStore.updateTime(seekTime)
  }
}

function handleSeekStart() {
  isDragging.value = true
}

function handleSeekEnd() {
  isDragging.value = false
}

// 播放控制
async function togglePlay() {
  if (playerStore.isPlaying) {
    playerStore.pause()
  } else {
    playerStore.play()
  }
}

function handleNext() {
  playerStore.playNext()
}

function handlePrev() {
  playerStore.playPrev()
}

// 滚动到当前歌词
function scrollToLyric(index: number) {
  if (lyricsContainerRef.value && lyrics.value.length > 0) {
    const lyricElements = lyricsContainerRef.value.querySelectorAll('.lyric-line')
    const targetElement = lyricElements[index] as HTMLElement
    if (targetElement) {
      const containerHeight = lyricsContainerRef.value.clientHeight
      const targetHeight = targetElement.clientHeight
      const scrollTop = targetElement.offsetTop - containerHeight / 2 + targetHeight / 2
      lyricsContainerRef.value.scrollTo({
        top: scrollTop,
        behavior: 'smooth',
      })
    }
  }
}

// 切换显示封面/歌词
function toggleView() {
  showLyrics.value = !showLyrics.value
}

// 监听歌曲变化，加载新歌词
watch(
  () => playerStore.currentSong,
  async (newSong) => {
    if (newSong) {
      await loadLyrics()
    }
  },
  { immediate: true }
)

// 监听歌词索引变化，自动滚动
watch(currentLyricIndex, (index) => {
  scrollToLyric(index)
})
</script>

<template>
  <div class="player">
    <div class="header">
      <button class="back-btn" @click="router.back()">
        <ArrowLeft />
      </button>
      <div class="header-info">
        <div class="header-title">{{ playerStore.currentSong?.name }}</div>
        <div class="header-subtitle">{{ playerStore.currentSong?.artist }}</div>
      </div>
      <button class="toggle-btn" @click="toggleView">
        <Tickets v-if="showLyrics" />
        <Picture v-else />
      </button>
    </div>

    <div class="content">
      <div v-if="playerStore.hasError" class="error-message">
        <p>{{ playerStore.errorMessage }}</p>
      </div>
      <div v-show="!showLyrics" class="album-cover-container">
        <img
          :src="playerStore.currentSong?.cover"
          alt="album"
          class="album-cover"
        />
        <div class="cover-shadow"></div>
      </div>

      <div v-show="showLyrics" ref="lyricsContainerRef" class="lyrics-container">
        <div v-if="lyrics.length > 0" class="lyrics">
          <div
            v-for="(lyric, index) in lyrics"
            :key="index"
            :class="['lyric-line', { active: index === currentLyricIndex }]"
          >
            {{ lyric }}
          </div>
        </div>
        <div v-else class="lyrics-empty">
          <p>暂无歌词</p>
        </div>
      </div>
    </div>

    <div class="controls">
      <div class="progress-container">
        <span class="time">{{ formatTime(playerStore.currentTime) }}</span>
        <input
          :value="isDragging ? progressValue : playerStore.progress"
          type="range"
          class="progress-bar"
          :style="{ background: progressBackground }"
          min="0"
          max="100"
          step="0.1"
          @input="handleSeek"
          @mousedown="handleSeekStart"
          @touchstart="handleSeekStart"
          @mouseup="handleSeekEnd"
          @touchend="handleSeekEnd"
        />
        <span class="time">{{ formatTime(playerStore.duration) }}</span>
      </div>

      <div class="buttons-container">
        <button class="control-btn" @click="handlePrev">
          <DArrowLeft />
        </button>
        <button class="play-btn" @click="togglePlay">
          <VideoPause v-if="playerStore.isPlaying" />
          <VideoPlay v-else />
        </button>
        <button class="control-btn" @click="handleNext">
          <DArrowRight />
        </button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.player {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(180deg, #0f0f1e 0%, #1a1a2e 50%, #16213e 100%);
}

.header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  max-width: 480px;
  margin: 0 auto;
  z-index: 100;

  .back-btn {
    width: 36px;
    height: 40px;
    border-radius: 12px;
    border: none;
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(20px);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
      background: rgba(255, 255, 255, 0.15);
      transform: scale(1.05);
    }

    &:active {
      transform: scale(0.95);
    }

    :deep(svg) {
      width: 18px;
      height: 18px;
    }
  }

  .header-info {
    flex: 1;
    min-width: 0;
  }

  .header-title {
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .header-subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.6);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .toggle-btn {
    width: 36px;
    height: 40px;
    border-radius: 12px;
    border: none;
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(20px);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
      background: rgba(255, 255, 255, 0.15);
      transform: scale(1.05);
    }

    &:active {
      transform: scale(0.95);
    }

    :deep(svg) {
      width: 18px;
      height: 18px;
    }
  }
}

.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 76px 20px 20px;
  overflow: hidden;
  min-height: 0;
}

.error-message {
  position: fixed;
  top: 120px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 200;
  padding: 12px 20px;
  background: rgba(239, 68, 68, 0.15);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 12px;
  text-align: center;
  max-width: 90%;

  p {
    font-size: 14px;
    color: #fca5a5;
    margin: 0;
  }
}

.album-cover-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
  min-height: 0;
}

.album-cover {
  width: min(65vw, 280px);
  height: min(65vw, 280px);
  border-radius: 20px;
  object-fit: cover;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.cover-shadow {
  position: absolute;
  width: 85vw;
  max-width: 320px;
  height: 40px;
  bottom: -30px;
  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.4) 0%, transparent 70%);
  filter: blur(15px);
}

.lyrics-container {
  flex: 1;
  height: 400px;
  overflow-y: auto;
  text-align: center;
  padding: 60px 20px;
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;

  &::-webkit-scrollbar {
    display: none;
  }

  .lyrics {
    display: flex;
    flex-direction: column;
    gap: 24px;
    min-height: 400px;
  }

  .lyric-line {
    font-size: 16px;
    color: rgba(255, 255, 255, 0.4);
    line-height: 1.6;
    transition: all 0.3s ease;
    padding: 8px 0;
    min-height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;

    &.active {
      font-size: 20px;
      color: #fff;
      font-weight: 600;
      text-shadow: 0 0 20px rgba(102, 126, 234, 0.6);
      transform: scale(1.05);
    }
  }

  .lyrics-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: rgba(255, 255, 255, 0.4);
    font-size: 14px;
  }
}

.controls {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  padding: 24px 20px 40px;
  background: linear-gradient(to top, rgba(15, 15, 30, 0.98) 0%, rgba(15, 15, 30, 0.95) 100%);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 100;

  &::before {
    content: '';
    position: absolute;
    top: -72px;
    left: 0;
    right: 0;
    height: 72px;
    background: linear-gradient(to bottom, transparent 0%, rgba(15, 15, 30, 0.95) 100%);
    pointer-events: none;
  }
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;

  .time {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.6);
    font-variant-numeric: tabular-nums;
    min-width: 40px;
    text-align: center;

    &:first-child {
      text-align: left;
    }

    &:last-child {
      text-align: right;
    }
  }

  .progress-bar {
    flex: 1;
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 4px;
    border-radius: 2px;
    outline: none;
    cursor: pointer;

    &::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #667eea;
      cursor: pointer;
      box-shadow: 0 0 10px rgba(102, 126, 234, 0.5);
      transition: transform 0.2s ease;

      &:hover {
        transform: scale(1.2);
      }
    }

    &::-moz-range-thumb {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #667eea;
      cursor: pointer;
      border: none;
      box-shadow: 0 0 10px rgba(102, 126, 234, 0.5);
    }
  }
}

.buttons-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 40px;
}

.play-btn {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5),
              0 3px 10px rgba(0, 0, 0, 0.3);

  &:hover {
    transform: scale(1.06);
    box-shadow: 0 8px 28px rgba(102, 126, 234, 0.6),
                0 4px 14px rgba(0, 0, 0, 0.35);
  }

  &:active {
    transform: scale(0.94);
  }

  :deep(svg) {
    width: 28px;
    height: 28px;
    margin-left: 2px;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
  }
}

.control-btn {
  width: 52px;
  height: 52px;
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
    width: 22px;
    height: 22px;
  }
}
</style>
