<script setup>
// 面核管理：copy 通行密钥管理页的 UI，但只支持新增。运营选择客户后，客户当面点「添加」
// 直接扫描绑定，当面完成即生效，不再经过 OTP 与 MIS 审核。
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import SiteHeader from './SiteHeader.vue'
import Footer from './Footer.vue'
import { i18n, tr } from './i18n'
import { demoAccounts } from './demoAccounts'
import { MAX_PASSKEYS, addPasskeyFor, passkeysOf } from './passkeys'

const t = (key, params) => i18n.global.t(key, params)
const selected = ref('100005')
const tick = ref(0)
const registering = ref(false)
const keys = computed(() => {
  tick.value
  return passkeysOf(selected.value)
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

// 点进来直接扫描绑定：不再验证旧密钥，直接为当前所选客户创建通行密钥并生效。
function startAdd() {
  if (!canAdd.value) return ElMessage.warning(t('passkeyAtLimit'))
  if (typeof window === 'undefined' || !('PublicKeyCredential' in window))
    return ElMessage.error(t('passkeyBrowserUnsupported'))
  registering.value = true
  ElMessage.info(t('passkeyRegistering'))
  setTimeout(() => {
    const passkey = addPasskeyFor(selected.value, deviceName())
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
      <section class="passkey-card">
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

        <label class="mis-passkey-field">
          <span>{{ $t('misAccount') }}</span>
          <el-select
            v-model="selected"
            class="mis-passkey-select"
          >
            <el-option
              v-for="item in demoAccounts"
              :key="item.id"
              :label="`${tr(item.label)}（${item.id}）`"
              :value="item.id"
            />
          </el-select>
        </label>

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
.mis-passkey-field {
  display: block;
  margin-bottom: 20px;
}
.mis-passkey-field span {
  display: block;
  margin-bottom: 8px;
  color: #303744;
  font-size: 14px;
}
.mis-passkey-select {
  width: 360px;
}
</style>
