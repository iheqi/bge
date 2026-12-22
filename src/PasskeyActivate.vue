<script setup>
// 面核临时链接: operations issues this link after the face-to-face review (valid 5 hours). The
// client signs in with the two OTP codes, binds a passkey on this device, and the binding only
// takes effect after operations approves it. Reusable or invalidated links cannot bind.
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import SiteHeader from './SiteHeader.vue'
import Footer from './Footer.vue'
import { i18n } from './i18n'
import { routeSearch } from './route'
import { findLink, linkStatus, submitPendingBinding } from './passkeyLinks'

const t = (key, params) => i18n.global.t(key, params)
const token = new URLSearchParams(routeSearch()).get('token') || ''
const link = ref(token ? findLink(token) : null)
const status = ref(link.value ? linkStatus(link.value) : 'missing')
const step = ref('otp')
const phoneCode = ref('')
const emailCode = ref('')
const name = ref(deviceName())
const binding = ref(false)

function deviceName() {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent
  const os = /iPhone|iPad/.test(ua)
    ? 'iOS'
    : /Macintosh/.test(ua)
      ? 'macOS'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Android/.test(ua)
          ? 'Android'
          : 'Device'
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Chrome\//.test(ua)
      ? 'Chrome'
      : /Safari\//.test(ua)
        ? 'Safari'
        : /Firefox\//.test(ua)
          ? 'Firefox'
          : 'Browser'
  return `${os} · ${browser}`
}
const expiry = link.value ? new Date(link.value.expiresAt).toLocaleString('sv-SE').slice(0, 16) : ''

function verifyOtp() {
  if (!/^\d{6}$/.test(phoneCode.value) || !/^\d{6}$/.test(emailCode.value))
    return ElMessage.warning(t('linkOtpRequired'))
  step.value = 'bind'
}
function bind() {
  if (binding.value) return
  if (!name.value.trim()) return ElMessage.warning(t('passkeyNameRequired'))
  binding.value = true
  setTimeout(() => {
    submitPendingBinding(link.value, name.value.trim())
    binding.value = false
    status.value = 'used'
  }, 800)
}
</script>
<template>
  <div class="user-page activate-page">
    <SiteHeader
      active=""
      guest
    />
    <main class="activate-main">
      <section class="activate-card">
        <h1>{{ $t('linkTitle') }}</h1>

        <template v-if="status === 'active'">
          <p class="activate-caption">{{ $t('linkCaption') }}</p>
          <p class="activate-meta">
            {{ $t(link.type === 'reset' ? 'linkTypeReset' : 'linkTypeFirst') }} ·
            {{ $t('linkExpiry', { time: expiry }) }}
          </p>
          <template v-if="step === 'otp'">
            <label class="activate-field">
              <span>{{ $t('linkOtpPhone') }}</span>
              <el-input
                v-model="phoneCode"
                maxlength="6"
                :placeholder="$t('linkOtpPhone')"
              />
            </label>
            <label class="activate-field">
              <span>{{ $t('linkOtpEmail') }}</span>
              <el-input
                v-model="emailCode"
                maxlength="6"
                :placeholder="$t('linkOtpEmail')"
              />
            </label>
            <button
              type="button"
              class="activate-submit"
              @click="verifyOtp"
            >
              {{ $t('linkOtpSubmit') }}
            </button>
          </template>
          <template v-else>
            <label class="activate-field">
              <span>{{ $t('linkBindName') }}</span>
              <el-input
                v-model="name"
                maxlength="32"
                :placeholder="$t('linkBindName')"
              />
            </label>
            <button
              type="button"
              class="activate-submit"
              :disabled="binding"
              @click="bind"
            >
              {{ $t('linkBindButton') }}
            </button>
          </template>
        </template>

        <p
          v-else-if="status === 'used'"
          class="activate-message"
        >
          {{ $t('linkBindDone') }}
        </p>
        <p
          v-else-if="status === 'approved'"
          class="activate-message activate-success"
        >
          {{ $t('linkStatusApproved') }}
        </p>
        <p
          v-else-if="status === 'expired'"
          class="activate-message activate-warn"
        >
          {{ $t('linkStatusExpired') }}
        </p>
        <p
          v-else-if="status === 'invalidated'"
          class="activate-message activate-warn"
        >
          {{ $t('linkStatusInvalidated') }}
        </p>
        <p
          v-else-if="status === 'rejected'"
          class="activate-message activate-warn"
        >
          {{ $t('linkStatusRejected') }}
        </p>
        <p
          v-else
          class="activate-message activate-warn"
        >
          {{ $t('linkNotFound') }}
        </p>
      </section>
    </main>
    <Footer />
  </div>
</template>
<style scoped>
.activate-page {
  background: #f5f5f5;
}
.activate-main {
  display: flex;
  justify-content: center;
  padding: 72px 24px 120px;
}
.activate-card {
  width: 480px;
  max-width: 100%;
  padding: 40px 44px 36px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 1px 4px rgb(35 45 60 / 8%);
}
.activate-card h1 {
  margin: 0 0 12px;
  color: #171d27;
  font-size: 22px;
  font-weight: 500;
}
.activate-caption {
  margin: 0 0 10px;
  color: #697585;
  font-size: 14px;
  line-height: 1.7;
}
.activate-meta {
  margin: 0 0 22px;
  color: #9aa3af;
  font-size: 12px;
}
.activate-field {
  display: block;
  margin-bottom: 18px;
}
.activate-field span {
  display: block;
  margin-bottom: 8px;
  color: #303744;
  font-size: 14px;
}
.activate-submit {
  width: 100%;
  height: 44px;
  margin-top: 6px;
  border: 0;
  border-radius: 4px;
  background: #f5ff18;
  color: #111;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.activate-submit:disabled {
  background: #e6ea9b;
  color: #6f7783;
  cursor: default;
}
.activate-message {
  margin: 8px 0 0;
  color: #303744;
  font-size: 14px;
  line-height: 1.8;
}
.activate-success {
  color: #2f9e5c;
}
.activate-warn {
  color: #b98c00;
}
</style>
