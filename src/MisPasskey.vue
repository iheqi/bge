<script setup>
// 面核管理：账号由链接 `?account=<id>` 指定，客户先使用链接绑定的账户登录（手机 + 邮箱 OTP），
// 登录后才进入绑定界面；点「添加」直接扫描绑定，当面完成即生效。
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import SiteHeader from './SiteHeader.vue'
import Footer from './Footer.vue'
import { i18n, tr } from './i18n'
import { accountOf } from './demoAccounts'
import { MAX_PASSKEYS, addPasskeyFor, passkeysOf } from './passkeys'
import { routeSearch } from './route'

const t = (key, params) => i18n.global.t(key, params)
const boundAccountId = new URLSearchParams(routeSearch()).get('account') || '100005'
const account = accountOf(boundAccountId)
const step = ref('login')
const phoneCode = ref('')
const emailCode = ref('')
const tick = ref(0)
const registering = ref(false)
const keys = computed(() => {
  tick.value
  return passkeysOf(boundAccountId)
})
const canAdd = computed(() => keys.value.length < MAX_PASSKEYS)

// The product names a new key after the device; the demo reads the same two facts from the UA.
function deviceName() {
  const ua = navigator.userAgent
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

// 先用链接绑定的账户登录，才能进入绑定；验证码与演示登录规则一致（两个 6 位码）。
function verifyOtp() {
  if (!/^\d{6}$/.test(phoneCode.value) || !/^\d{6}$/.test(emailCode.value))
    return ElMessage.warning(t('linkOtpRequired'))
  step.value = 'bind'
}

function startAdd() {
  if (!canAdd.value) return ElMessage.warning(t('passkeyAtLimit'))
  if (typeof window === 'undefined' || !('PublicKeyCredential' in window))
    return ElMessage.error(t('passkeyBrowserUnsupported'))
  registering.value = true
  ElMessage.info(t('passkeyRegistering'))
  setTimeout(() => {
    const passkey = addPasskeyFor(boundAccountId, deviceName())
    registering.value = false
    if (!passkey) return ElMessage.warning(t('passkeyAtLimit'))
    tick.value++
    ElMessage.success(t('passkeyAdded'))
  }, 800)
}
</script>
<template>
  <div class="user-page mis-passkey-page">
    <SiteHeader
      active=""
      guest
    />
    <main class="mis-passkey-main">
      <!-- 登录步骤：账号由链接指定，客户只能用该账户登录。 -->
      <section
        v-if="step === 'login'"
        class="passkey-card"
      >
        <div class="passkey-head">
          <div>
            <h1>{{ $t('misLoginTitle') }}</h1>
            <p>{{ $t('misLoginHint') }}</p>
          </div>
        </div>
        <p class="mis-passkey-account">
          {{ $t('misAccount') }}：{{ tr(account.label) }}（UID {{ account.uid }}）
        </p>
        <label class="mis-login-field">
          <span>{{ $t('linkOtpPhone') }}</span>
          <el-input
            v-model="phoneCode"
            maxlength="6"
            :placeholder="$t('linkOtpPhone')"
          />
        </label>
        <label class="mis-login-field">
          <span>{{ $t('linkOtpEmail') }}</span>
          <el-input
            v-model="emailCode"
            maxlength="6"
            :placeholder="$t('linkOtpEmail')"
          />
        </label>
        <button
          type="button"
          class="passkey-add mis-login-submit"
          @click="verifyOtp"
        >
          {{ $t('linkOtpSubmit') }}
        </button>
      </section>

      <!-- 绑定步骤：copy 通行密钥管理页，只支持新增。 -->
      <section
        v-else
        class="passkey-card"
      >
        <div class="passkey-head">
          <div>
            <h1>{{ $t('misPasskeyTitle') }}</h1>
            <p>{{ $t('misPasskeyCaption') }}</p>
          </div>
          <div class="passkey-head-actions">
            <span>{{ $t('passkeyUsed', { count: keys.length, max: MAX_PASSKEYS }) }}</span>
            <button
              type="button"
              class="passkey-add"
              :disabled="!canAdd || registering"
              @click="startAdd"
            >
              {{ $t('passkeyAdd') }}
            </button>
          </div>
        </div>

        <p class="mis-passkey-account">
          {{ $t('misAccount') }}：{{ tr(account.label) }}（UID {{ account.uid }}）
        </p>

        <el-table
          :data="keys"
          :header-cell-style="{ background: '#f4f6f9', color: '#697585', fontWeight: '400' }"
          :empty-text="$t('passkeyEmpty')"
        >
          <el-table-column
            prop="name"
            :label="$t('passkeyDeviceName')"
            min-width="180"
          />
          <el-table-column
            prop="createdAt"
            :label="$t('passkeyAddedAt')"
            min-width="200"
          />
          <el-table-column
            :label="$t('passkeyLastUsedAt')"
            min-width="200"
          >
            <template #default="{ row }">{{ row.lastUsed || '—' }}</template>
          </el-table-column>
        </el-table>
      </section>
    </main>
    <Footer />
  </div>
</template>
<style scoped>
.mis-passkey-page {
  background: #f5f5f5;
}
.mis-passkey-main {
  max-width: 900px;
  margin: 0 auto;
  padding: 40px 24px 96px;
}
.passkey-card {
  padding: 28px 30px 32px;
  border-radius: 4px;
  background: #fff;
}
.passkey-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 22px;
}
.passkey-head h1 {
  margin: 0;
  color: #1f1f1f;
  font-size: 20px;
  font-weight: 500;
}
.passkey-head p {
  margin: 8px 0 0;
  color: #9fa9bd;
  font-size: 14px;
}
.passkey-head-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #606266;
  font-size: 14px;
}
.passkey-add {
  height: 38px;
  padding: 0 20px;
  border: 0;
  border-radius: 4px;
  background: #f5ff18;
  color: #111;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.passkey-add:disabled {
  background: #e6ea9b;
  color: #6f7783;
  cursor: default;
}
.mis-passkey-account {
  margin: 0 0 20px;
  color: #303744;
  font-size: 14px;
}
.mis-login-field {
  display: block;
  margin-bottom: 16px;
}
.mis-login-field span {
  display: block;
  margin-bottom: 8px;
  color: #303744;
  font-size: 14px;
}
.mis-login-submit {
  width: 100%;
  height: 44px;
  margin-top: 6px;
}
</style>
