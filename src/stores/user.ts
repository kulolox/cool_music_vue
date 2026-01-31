import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { musicApi } from '../services/musicApi'

interface UserProfile {
  userId: number
  nickname: string
  avatarUrl: string
  signature: string
  followeds: number
  follows: number
  playlistCount: number
}

export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile | null>(null)
  const playlists = ref<any[]>([])
  const loading = ref(false)

  const isLoggedIn = computed(() => !!profile.value)

  async function checkLoginStatus() {
    try {
      loading.value = true
      const result = await musicApi.checkLoginStatus()
      if (result.loggedIn && result.profile) {
        profile.value = {
          userId: result.profile.userId,
          nickname: result.profile.nickname,
          avatarUrl: result.profile.avatarUrl,
          signature: result.profile.signature || '',
          followeds: result.profile.followeds || 0,
          follows: result.profile.follows || 0,
          playlistCount: result.profile.playlistCount || 0
        }
        
        await fetchUserPlaylists()
      } else {
        profile.value = null
        playlists.value = []
      }
    } catch (error) {
      console.error('Failed to check login status:', error)
      profile.value = null
      playlists.value = []
    } finally {
      loading.value = false
    }
  }

  async function fetchUserPlaylists() {
    if (!profile.value) return
    
    try {
      const result = await musicApi.getUserPlaylists(profile.value.userId.toString())
      playlists.value = result
    } catch (error) {
      console.error('Failed to fetch user playlists:', error)
    }
  }

  async function logout() {
    const success = await musicApi.logout()
    if (success) {
      profile.value = null
      playlists.value = []
    }
    return success
  }

  return {
    profile,
    playlists,
    loading,
    isLoggedIn,
    checkLoginStatus,
    fetchUserPlaylists,
    logout
  }
})
