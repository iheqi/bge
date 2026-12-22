<script setup>
// 演示用运营后台：模拟 MIS 在面核后下发/失效 5 小时临时链接，并人工审核客户通过链接提交的
// 通行密钥绑定。客户端页面不公开这个入口，仅用于把面核临时方案走完整。
import { computed, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SiteHeader from './SiteHeader.vue'
import Footer from './Footer.vue'
import { i18n, tr } from './i18n'
import { demoAccounts } from './demoAccounts'
import { passkeysOf } from './passkeys'
import {
  activeLinkFor,
  approvePending,
  createLink,
  invalidateLink,
  linkStatus,
  linksFor,
  pendingFor,
  rejectPending,
} from './passkeyLinks'
import { go } from './route'

const t = (key, params) => i18n.global.t(key, params)
const selected = ref('100005')
const tick = ref(0)
const account = computed(
  () => demoAccounts.find((item) => item.id === selected.value) ?? demoAccounts[0],
)
const keys = computed(() => {
  tick.value
  return passkeysOf(selected.value)
})
const links = computed(() => {
  tick.value
  return linksFor(selected.value)
})
const active = computed(() => {
  tick.value
  return activeLinkFor(selected.value)
})
const pending = computed(() => {
  tick.value
  return pendingFor(selected.value)
})
const statusKeys = {
  active: 'misStatusActive',
  used: 'misStatusUsed',
  expired: 'misStatusExpired',
  invalidated: 'misStatusInvalidated',
  approved: 'misStatusApproved',
  rejected: 'misStatusRejected',
}
const statusText = (link) => t(statusKeys[linkStatus(link)] ?? 'misNoLink')
const linkUrl = (token) => `${window.location.origin}/bge/hk/zh-CN/passkey-activate?token=${token}`
const expiry = (link) => new Date(link.expiresAt).toLocaleString('sv-SE').slice(0, 16)

function issue(type) {
  if (type === 'reset') {
    ElMessageBox.confirm(t('misIssueResetConfirm'), t('misPasskeyTitle'), {
      confirmButtonText: t('apiConfirm'),
      cancelButtonText: t('text183'),
      type: 'warning',
    })
      .then(() => {
        createLink(selected.value, 'reset')
        tick.value++
      })
      .catch(() => {})
    return
  }
  createLink(selected.value, 'first-bind')
  tick.value++
}
function invalidate(token) {
  invalidateLink(token)
  tick.value++
}
function approve() {
  approvePending(selected.value)
  tick.value++
  ElMessage.success(t('misApproved'))
}
function reject() {
  rejectPending(selected.value)
  tick.value++
  ElMessage.info(t('misRejected'))
}
function open(token) {
  go(`/bge/hk/zh-CN/passkey-activate?token=${token}`)
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success(t('apiCopied'))
  } catch {
    ElMessage.error(t('apiCopyFailed'))
  }
}
</script>
<template>
  <div class="user-page mis-passkey-page">
    <SiteHeader
      active=""
      guest
    />
    <main class="mis-passkey-main">
      <section class="mis-passkey-card">
        <h1>{{ $t('misPasskeyTitle') }}</h1>
        <p class="mis-passkey-caption">{{ $t('misPasskeyCaption') }}</p>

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

        <div class="mis-passkey-block">
          <h3>{{ $t('misKeys') }}（{{ keys.length }}）</h3>
          <p
            v-for="key in keys"
            :key="key.id"
            class="mis-passkey-row"
          >
            ● {{ key.name }}<small>{{ key.createdAt }}</small>
          </p>
          <p
            v-if="!keys.length"
            class="mis-passkey-empty"
          >
            —
          </p>
        </div>

        <div class="mis-passkey-actions">
          <button
            type="button"
            class="mis-passkey-button"
            @click="issue('first-bind')"
          >
            {{ $t('misIssueFirst') }}
          </button>
          <button
            type="button"
            class="mis-passkey-button mis-passkey-warn"
            @click="issue('reset')"
          >
            {{ $t('misIssueReset') }}
          </button>
        </div>

        <div class="mis-passkey-block">
          <h3>{{ $t('misLinkIssued') }}</h3>
          <p
            v-if="!links.length"
            class="mis-passkey-empty"
          >
            {{ $t('misNoLink') }}
          </p>
          <div
            v-for="link in links.slice(0, 3)"
            :key="link.token"
            class="mis-passkey-link"
          >
            <p>
              {{ $t(link.type === 'reset' ? 'linkTypeReset' : 'linkTypeFirst') }} ·
              {{ statusText(link) }} · {{ $t('linkExpiry', { time: expiry(link) }) }}
            </p>
            <p class="mis-passkey-url">{{ linkUrl(link.token) }}</p>
            <div class="mis-passkey-link-actions">
              <button
                v-if="link.token === active?.token"
                type="button"
                class="mis-passkey-link-button"
                @click="open(link.token)"
              >
                {{ $t('misOpenLink') }}
              </button>
              <button
                type="button"
                class="mis-passkey-link-button"
                @click="copy(linkUrl(link.token))"
              >
                {{ $t('misCopyLink') }}
              </button>
              <button
                v-if="linkStatus(link) === 'active'"
                type="button"
                class="mis-passkey-link-button mis-passkey-warn"
                @click="invalidate(link.token)"
              >
                {{ $t('misInvalidate') }}
              </button>
            </div>
          </div>
        </div>

        <div
          v-if="pending"
          class="mis-passkey-block"
        >
          <h3>{{ $t('misPending') }}</h3>
          <p class="mis-passkey-row">
            ● {{ pending.name }}<small>{{ pending.createdAt }}</small>
          </p>
          <div class="mis-passkey-actions">
            <button
              type="button"
              class="mis-passkey-button"
              @click="approve"
            >
              {{ $t('misApprove') }}
            </button>
            <button
              type="button"
              class="mis-passkey-button mis-passkey-warn"
              @click="reject"
            >
              {{ $t('misReject') }}
            </button>
          </div>
        </div>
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
  display: flex;
  justify-content: center;
  padding: 48px 24px 96px;
}
.mis-passkey-card {
  width: 760px;
  max-width: 100%;
  padding: 36px 40px 32px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 1px 4px rgb(35 45 60 / 8%);
}
.mis-passkey-card h1 {
  margin: 0 0 10px;
  color: #171d27;
  font-size: 22px;
  font-weight: 500;
}
.mis-passkey-caption {
  margin: 0 0 22px;
  color: #9aa3af;
  font-size: 13px;
}
.mis-passkey-field span {
  display: block;
  margin-bottom: 8px;
  color: #303744;
  font-size: 14px;
}
.mis-passkey-select {
  width: 320px;
}
.mis-passkey-block {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid #edf0f4;
}
.mis-passkey-block h3 {
  margin: 0 0 12px;
  color: #303744;
  font-size: 15px;
  font-weight: 600;
}
.mis-passkey-row {
  display: flex;
  justify-content: space-between;
  margin: 6px 0;
  color: #303744;
  font-size: 13px;
}
.mis-passkey-row small {
  color: #9aa3af;
}
.mis-passkey-empty {
  margin: 0;
  color: #9aa3af;
  font-size: 13px;
}
.mis-passkey-actions {
  display: flex;
  gap: 14px;
  margin-top: 18px;
}
.mis-passkey-button {
  height: 38px;
  padding: 0 18px;
  border: 0;
  border-radius: 4px;
  background: #f5ff18;
  color: #111;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.mis-passkey-warn {
  background: #fdecec;
  color: #c0392b;
}
.mis-passkey-link {
  margin-bottom: 14px;
  padding: 12px 14px;
  border-radius: 4px;
  background: #f7f9fb;
  color: #303744;
  font-size: 13px;
}
.mis-passkey-link p {
  margin: 0 0 6px;
}
.mis-passkey-url {
  color: #697585;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  overflow-wrap: anywhere;
}
.mis-passkey-link-actions {
  display: flex;
  gap: 12px;
}
.mis-passkey-link-button {
  padding: 0;
  border: 0;
  background: none;
  color: #d9a600;
  font-size: 13px;
  cursor: pointer;
}
</style>
