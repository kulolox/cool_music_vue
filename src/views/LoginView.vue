<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock, Switch } from '@element-plus/icons-vue'
import { musicApi } from '../services/musicApi'
import QRCode from 'qrcode'

const router = useRouter()
const loginMethod = ref<'account' | 'qr'>('account')

const accountForm = ref({
  phone: '',
  password: ''
})

const loading = ref(false)
const errorMessage = ref('')
const qrCodeUrl = ref('')
const qrStatus = ref<'init' | 'waiting' | 'scanned' | 'success' | 'expired'>('init')
const qrCheckTimer = ref<number | null>(null)
const qrKey = ref('')

onMounted(() => {
  if (loginMethod.value === 'qr') {
    generateQrCode()
  }
})

onBeforeUnmount(() => {
  if (qrCheckTimer.value) {
    clearInterval(qrCheckTimer.value)
  }
})

async function generateQrCode() {
  try {
    qrStatus.value = 'init'
    const keyData = await musicApi.getQrKey()
    if (keyData?.unikey) {
      qrKey.value = keyData.unikey
      const loginUrl = `https://music.163.com/login?codekey=${keyData.unikey}`
      qrCodeUrl.value = await QRCode.toDataURL(loginUrl)
      qrStatus.value = 'waiting'
      startQrCheck(keyData.unikey)
    }
  } catch (error) {
    console.error('Failed to generate QR code:', error)
    errorMessage.value = '二维码生成失败，请重试'
    qrStatus.value = 'init'
  }
}

function stopQrCheck() {
  if (qrCheckTimer.value) {
    clearInterval(qrCheckTimer.value)
    qrCheckTimer.value = null
  }
}

function startQrCheck(unikey: string) {
  stopQrCheck()

  qrCheckTimer.value = setInterval(async () => {
    try {
      const result = await musicApi.checkQrStatus(unikey)
      
      if (result.code === 802 && qrStatus.value !== 'scanned') {
        qrStatus.value = 'scanned'
      } else if (result.code === 803) {
        qrStatus.value = 'success'
        stopQrCheck()
        await handleLoginSuccess(result)
      } else if (result.code === 800) {
        qrStatus.value = 'expired'
        stopQrCheck()
      }
    } catch (error) {
      console.error('QR check error:', error)
    }
  }, 2000)
}

async function handleLoginSuccess(result: any) {
  try {
    await musicApi.saveLoginToken(result)
    router.push('/')
  } catch (error) {
    console.error('Failed to save login:', error)
    errorMessage.value = '登录成功但保存失败，请重试'
  }
}

async function handleAccountLogin() {
  if (!accountForm.value.phone || !accountForm.value.password) {
    errorMessage.value = '请输入手机号和密码'
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    const result = await musicApi.loginWithPhone(
      accountForm.value.phone,
      accountForm.value.password
    )

    if (result.code === 200) {
      await handleLoginSuccess(result)
    } else {
      errorMessage.value = result.message || '登录失败，请检查账号密码'
    }
  } catch (error: any) {
    console.error('Login error:', error)
    errorMessage.value = error.message || '登录失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

function switchMethod(method: 'account' | 'qr') {
  loginMethod.value = method
  errorMessage.value = ''
  
  if (method === 'qr') {
    stopQrCheck()
    generateQrCode()
  } else {
    stopQrCheck()
  }
}

function refreshQrCode() {
  stopQrCheck()
  generateQrCode()
}

function goToHome() {
  router.push('/')
}
</script>

<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <h1 class="login-title">Music</h1>
        <p class="login-subtitle">欢迎回来</p>
      </div>

      <div class="login-tabs">
        <button
          class="tab-btn"
          :class="{ active: loginMethod === 'account' }"
          @click="switchMethod('account')"
        >
          账号登录
        </button>
        <button
          class="tab-btn"
          :class="{ active: loginMethod === 'qr' }"
          @click="switchMethod('qr')"
        >
          扫码登录
        </button>
      </div>

      <div class="login-content">
        <div v-if="loginMethod === 'account'" class="account-form">
          <div class="form-item">
            <div class="input-wrapper">
              <User class="input-icon" />
              <input
                v-model="accountForm.phone"
                type="tel"
                placeholder="手机号码"
                class="form-input"
                maxlength="11"
              />
            </div>
          </div>

          <div class="form-item">
            <div class="input-wrapper">
              <Lock class="input-icon" />
              <input
                v-model="accountForm.password"
                type="password"
                placeholder="密码"
                class="form-input"
              />
            </div>
          </div>

          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <button
            class="login-btn"
            :class="{ loading }"
            @click="handleAccountLogin"
            :disabled="loading"
          >
            {{ loading ? '登录中...' : '登录' }}
          </button>
        </div>

        <div v-else class="qr-form">
          <div class="qr-wrapper">
            <div v-if="qrStatus === 'expired'" class="qr-expired">
              <div class="expired-mask">
                <Switch class="refresh-icon" @click="refreshQrCode" />
                <p>二维码已过期</p>
                <button class="refresh-btn" @click="refreshQrCode">刷新</button>
              </div>
            </div>
            
            <div v-if="qrStatus === 'scanned'" class="qr-scanned">
              <div class="scanned-mask">
                <p>扫描成功</p>
                <p>请在手机上确认</p>
              </div>
            </div>

            <div v-if="qrStatus === 'success'" class="qr-success">
              <div class="success-mask">
                <p>登录成功!</p>
              </div>
            </div>

            <img v-if="qrStatus === 'waiting' && qrCodeUrl" :src="qrCodeUrl" alt="QR Code" class="qr-image" />
            <div v-if="qrStatus === 'init'" class="qr-loading">生成二维码中...</div>
          </div>

          <div class="qr-tips">
            <p v-if="qrStatus === 'waiting'">请使用网易云音乐APP扫码登录</p>
            <p v-else-if="qrStatus === 'scanned'" class="scanned-tip">请在手机上确认登录</p>
            <p v-else-if="qrStatus === 'expired'" class="expired-tip">二维码已过期，请刷新</p>
          </div>

          <button v-if="qrStatus === 'expired'" class="refresh-qr-btn" @click="refreshQrCode">
            刷新二维码
          </button>
        </div>
      </div>

      <div class="login-footer">
        <button class="back-home-btn" @click="goToHome">返回首页</button>
      </div>
    </div>

    <div class="background-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 20px;
}

.background-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.3;
  filter: blur(60px);
}

.circle-1 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  top: -100px;
  right: -100px;
  animation: float 8s ease-in-out infinite;
}

.circle-2 {
  width: 250px;
  height: 250px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  bottom: -80px;
  left: -80px;
  animation: float 10s ease-in-out infinite reverse;
}

.circle-3 {
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: float 12s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-20px) scale(1.05);
  }
}

.login-container {
  position: relative;
  width: 100%;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  padding: 32px 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.4s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 28px;
}

.login-title {
  font-size: 32px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
  letter-spacing: -0.5px;
}

.login-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
  font-weight: 400;
}

.login-tabs {
  display: flex;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  padding: 4px;
  margin-bottom: 24px;
}

.tab-btn {
  flex: 1;
  padding: 10px 16px;
  background: transparent;
  border: none;
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn:hover {
  color: rgba(255, 255, 255, 0.8);
}

.tab-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.login-content {
  min-height: 320px;
}

.account-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-item {
  position: relative;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 0 12px;
  transition: all 0.2s ease;
}

.input-wrapper:focus-within {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(102, 126, 234, 0.5);
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.input-icon {
  width: 18px;
  height: 18px;
  color: rgba(255, 255, 255, 0.4);
  flex-shrink: 0;
}

.form-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  padding: 12px 8px;
  color: #fff;
  font-size: 15px;
  font-weight: 400;
}

.form-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.error-message {
  padding: 12px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 10px;
  color: #fca5a5;
  font-size: 13px;
  text-align: center;
  line-height: 1.4;
}

.login-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 14px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.login-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.qr-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
}

.qr-wrapper {
  position: relative;
  width: 240px;
  height: 240px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.qr-image {
  width: 220px;
  height: 220px;
  display: block;
}

.qr-loading {
  color: rgba(0, 0, 0, 0.5);
  font-size: 14px;
}

.qr-expired,
.qr-scanned,
.qr-success {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.3s ease;
}

.expired-mask,
.scanned-mask,
.success-mask {
  text-align: center;
}

.expired-mask p,
.scanned-mask p,
.success-mask p {
  color: #1f2937;
  font-size: 15px;
  font-weight: 500;
  margin: 4px 0;
}

.expired-mask p:last-child {
  font-size: 13px;
  color: #6b7280;
}

.scanned-mask p:first-child {
  font-size: 18px;
  color: #059669;
  margin-bottom: 8px;
}

.success-mask p {
  font-size: 20px;
  color: #059669;
  font-weight: 600;
}

.refresh-icon {
  width: 48px;
  height: 48px;
  color: #4b5563;
  margin-bottom: 12px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.refresh-icon:hover {
  transform: rotate(180deg);
}

.refresh-btn {
  margin-top: 8px;
  padding: 8px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.refresh-btn:hover {
  transform: scale(1.05);
}

.qr-tips {
  text-align: center;
  margin-bottom: 16px;
}

.qr-tips p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 400;
}

.scanned-tip {
  color: #34d399 !important;
}

.expired-tip {
  color: #fbbf24 !important;
}

.refresh-qr-btn {
  padding: 10px 24px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: #fff;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.refresh-qr-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.login-footer {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.back-home-btn {
  padding: 10px 24px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease;
}

.back-home-btn:hover {
  color: rgba(255, 255, 255, 0.9);
}
</style>
