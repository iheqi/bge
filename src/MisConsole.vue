<script setup>
// MIS 运营后台：客户详情「通行密钥」页签。运营在此下发面核链接、管理链接、清空重置与删除
// 密钥；清空重置和删除需要双人复核，同人审核会被拦截。演示用两个运营账号切换。
import { computed, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SiteHeader from './SiteHeader.vue'
import Footer from './Footer.vue'
import { i18n, tr } from './i18n'
import { demoAccounts } from './demoAccounts'
import { MAX_PASSKEYS, passkeysOf } from './passkeys'
import {
  activeLinkFor,
  createLink,
  invalidateLink,
  linkStatus,
  linksFor,
  readApprovals,
  approveApproval,
  rejectApproval,
  submitApproval,
} from './passkeyLinks'
import { go } from './route'

const t = (key, params) => i18n.global.t(key, params)
const operators = ['op1', 'op2']
const operator = ref('op1')
const selected = ref('100005')
const tick = ref(0)

const account = computed(
  () => demoAccounts.find((item) => item.id === selected.value) ?? demoAccounts[0],
)
const kycPassed = computed(() => Boolean(account.value.kyc))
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
const approvals = computed(() => {
  tick.value
  return readApprovals()
})
const pendingApprovals = computed(() => approvals.value.filter((a) => a.status === 'pending'))

const statusKeys = {
  active: 'misLinkActive',
  used: 'misLinkUsed',
  expired: 'misLinkExpired',
  invalidated: 'misLinkInvalidated',
  approved: 'misLinkUsed',
  rejected: 'misLinkInvalidated',
}
const statusText = (link) => t(statusKeys[linkStatus(link)] ?? 'misLinkInvalidated')
const expiry = (link) => new Date(link.expiresAt).toLocaleString('sv-SE').slice(0, 16)
const approvalAccount = (id) => demoAccounts.find((item) => item.id === id)?.label ?? id

function refresh() {
  tick.value++
}
function switchOperator() {
  operator.value = operator.value === 'op1' ? 'op2' : 'op1'
  ElMessage.success(t('misOperatorSwitched', { operator: operator.value === 'op1' ? 'A' : 'B' }))
}

// 场景 1：KYC 终审前下发按钮置灰。
function issueFirst() {
  if (!kycPassed.value) return ElMessage.warning(t('misIssueFirstLocked'))
  ElMessageBox.confirm(t('misLinkConfirm'), t('misIssueFirst'), {
    confirmButtonText: t('apiConfirm'),
    cancelButtonText: t('text183'),
    type: 'warning',
  })
    .then(() => {
      createLink(selected.value, 'first-bind')
      refresh()
    })
    .catch(() => {})
}

// 场景 3：手动失效与重发（重发自动作废旧链接）。
function invalidate(token) {
  ElMessageBox.confirm(t('misInvalidateConfirm'), t('misInvalidate'), {
    confirmButtonText: t('apiConfirm'),
    cancelButtonText: t('text183'),
    type: 'warning',
  })
    .then(() => {
      invalidateLink(token)
      refresh()
    })
    .catch(() => {})
}
function reissue() {
  ElMessageBox.confirm(t('misReissueConfirm'), t('misLinkReissue'), {
    confirmButtonText: t('apiConfirm'),
    cancelButtonText: t('text183'),
    type: 'warning',
  })
    .then(() => {
      createLink(selected.value, 'first-bind')
      refresh()
    })
    .catch(() => {})
}

// 场景 4：清空重置（双人复核）。
function clearReset() {
  if (!keys.value.length) return ElMessage.warning(t('misNoKeys'))
  ElMessageBox.prompt(t('misClearResetRemark'), t('misClearReset'), {
    confirmButtonText: t('misSubmitApproval'),
    cancelButtonText: t('text183'),
    inputPlaceholder: t('misRemarkPlaceholder'),
    inputValidator: (v) => Boolean(v && v.trim()) || t('misRemarkPlaceholder'),
  })
    .then(({ value }) => {
      submitApproval({
        type: 'clear-reset',
        accountId: selected.value,
        remark: value.trim(),
        applicant: operator.value,
      })
      refresh()
      ElMessage.success(t('misApprovalSubmitted'))
    })
    .catch(() => {})
}

// 场景 5：删除单把密钥（双人复核 + 最后 1 把保护）。
function deleteKey(key) {
  if (keys.value.length <= 1) return ElMessage.warning(t('misLastKeyBlocked'))
  ElMessageBox.prompt(t('misDeleteRemark'), t('misDeleteKey'), {
    confirmButtonText: t('misSubmitApproval'),
    cancelButtonText: t('text183'),
    inputPlaceholder: t('misRemarkPlaceholder'),
    inputValidator: (v) => Boolean(v && v.trim()) || t('misRemarkPlaceholder'),
  })
    .then(({ value }) => {
      submitApproval({
        type: 'delete-key',
        accountId: selected.value,
        keyId: key.id,
        keyName: key.name,
        remark: value.trim(),
        applicant: operator.value,
      })
      refresh()
      ElMessage.success(t('misApprovalSubmitted'))
    })
    .catch(() => {})
}

function approve(id) {
  const result = approveApproval(id, operator.value)
  if (result.error === 'self-approve') return ElMessage.warning(t('misSelfApprove'))
  if (result.error === 'last-key') return ElMessage.warning(t('misLastKeyBlocked'))
  refresh()
  ElMessage.success(t('misApproved'))
}
function reject(id) {
  rejectApproval(id, operator.value)
  refresh()
  ElMessage.info(t('misRejected'))
}

// 场景 2：打开客户面核页（复用老登录页，登录成功后进入绑定页）。
function openClient() {
  go(`/bge/hk/zh-CN/login?account=${selected.value}`)
}
</script>
<template>
  <div class="user-page mis-console-page">
    <SiteHeader
      active=""
      guest
    />
    <main class="mis-console-main">
      <section class="passkey-card">
        <div class="passkey-head">
          <div>
            <h1>{{ $t('misConsoleTitle') }}</h1>
            <p>{{ $t('misConsoleCaption') }}</p>
          </div>
          <div class="mis-console-actions">
            <button
              type="button"
              class="mis-console-ghost"
              @click="switchOperator"
            >
              {{ $t('misSwitchOperator') }}（{{ operator === 'op1' ? 'A' : 'B' }}）
            </button>
          </div>
        </div>

        <label class="mis-console-field">
          <span>{{ $t('misAccount') }}</span>
          <el-select
            v-model="selected"
            class="mis-console-select"
            @change="refresh"
          >
            <el-option
              v-for="item in demoAccounts"
              :key="item.id"
              :label="`${tr(item.label)}（${item.id}）`"
              :value="item.id"
            />
          </el-select>
        </label>

        <p class="mis-console-kyc">
          {{ $t('misKycStatus') }}：<b :class="kycPassed ? 'ok' : 'warn'">{{
            kycPassed ? $t('misKycVerified') : $t('misKycNotVerified')
          }}</b>
        </p>

        <!-- 密钥列表 + 操作 -->
        <div class="mis-console-actions">
          <button
            type="button"
            class="mis-console-button"
            :disabled="!kycPassed"
            :title="kycPassed ? undefined : $t('misIssueFirstLocked')"
            @click="issueFirst"
          >
            {{ $t('misIssueFirst') }}
          </button>
          <button
            type="button"
            class="mis-console-button"
            :disabled="!keys.length"
            @click="clearReset"
          >
            {{ $t('misClearReset') }}
          </button>
          <button
            type="button"
            class="mis-console-ghost"
            @click="openClient"
          >
            {{ $t('misOpenClient') }}
          </button>
        </div>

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
            min-width="190"
          />
          <el-table-column
            :label="$t('passkeyLastUsedAt')"
            min-width="190"
          >
            <template #default="{ row }">{{ row.lastUsed || '—' }}</template>
          </el-table-column>
          <el-table-column
            :label="$t('text065')"
            width="120"
            align="right"
          >
            <template #default="{ row }">
              <button
                type="button"
                class="mis-console-danger"
                @click="deleteKey(row)"
              >
                {{ $t('misDeleteKey') }}
              </button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 临时链接卡片 -->
        <div class="mis-console-links">
          <h3>
            {{ $t('misLinkIssued') }}
            <button
              v-if="active"
              type="button"
              class="mis-console-ghost"
              @click="reissue"
            >
              {{ $t('misLinkReissue') }}
            </button>
          </h3>
          <p
            v-if="!links.length"
            class="mis-console-empty"
          >
            {{ $t('misNoLink') }}
          </p>
          <div
            v-for="link in links.slice(0, 5)"
            :key="link.token"
            class="mis-console-link"
          >
            <p>
              {{ $t(link.type === 'reset' ? 'linkTypeReset' : 'linkTypeFirst') }} ·
              {{ statusText(link) }} · {{ $t('linkExpiry', { time: expiry(link) }) }}
            </p>
            <div class="mis-console-link-actions">
              <button
                v-if="link.token === active?.token"
                type="button"
                class="mis-console-link-button"
                @click="openClient"
              >
                {{ $t('misOpenClient') }}
              </button>
              <button
                v-if="linkStatus(link) === 'active'"
                type="button"
                class="mis-console-link-button mis-console-danger"
                @click="invalidate(link.token)"
              >
                {{ $t('misInvalidate') }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 审批工作台（双人复核） -->
      <section class="passkey-card mis-console-approvals">
        <div class="passkey-head">
          <div>
            <h1>{{ $t('misApprovals') }}</h1>
            <p>{{ $t('misApprovalsCaption') }}</p>
          </div>
        </div>
        <p
          v-if="!pendingApprovals.length"
          class="mis-console-empty"
        >
          {{ $t('misNoPending') }}
        </p>
        <div
          v-for="item in pendingApprovals"
          :key="item.id"
          class="mis-console-approval"
        >
          <p>
            <b>{{ approvalAccount(item.accountId) }}</b> ·
            {{ $t(item.type === 'clear-reset' ? 'misClearReset' : 'misDeleteKey') }}
            <template v-if="item.type === 'delete-key'">（{{ item.keyName }}）</template>
          </p>
          <p class="mis-console-remark">
            {{ $t('misRemark') }}：{{ item.remark }}
            <small>{{ $t('misApplicant') }}：{{ item.applicant === 'op1' ? 'A' : 'B' }}</small>
          </p>
          <div class="mis-console-link-actions">
            <button
              type="button"
              class="mis-console-button"
              @click="approve(item.id)"
            >
              {{ $t('misApprove') }}
            </button>
            <button
              type="button"
              class="mis-console-ghost mis-console-danger"
              @click="reject(item.id)"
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
.mis-console-page {
  background: #f5f5f5;
}
.mis-console-main {
  max-width: 960px;
  margin: 0 auto;
  padding: 40px 24px 96px;
}
.passkey-card {
  padding: 28px 30px 32px;
  border-radius: 4px;
  background: #fff;
}
.mis-console-approvals {
  margin-top: 20px;
}
.passkey-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 20px;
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
.mis-console-field {
  display: block;
  margin-bottom: 16px;
}
.mis-console-field span {
  display: block;
  margin-bottom: 8px;
  color: #303744;
  font-size: 14px;
}
.mis-console-select {
  width: 360px;
}
.mis-console-kyc {
  margin: 0 0 16px;
  color: #303744;
  font-size: 14px;
}
.mis-console-kyc .ok {
  color: #2f9e5c;
}
.mis-console-kyc .warn {
  color: #c26b00;
}
.mis-console-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0 0 18px;
}
.mis-console-button {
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
.mis-console-button:disabled {
  background: #e6ea9b;
  color: #6f7783;
  cursor: not-allowed;
}
.mis-console-ghost {
  height: 34px;
  padding: 0 14px;
  border: 1px solid #dfe4ec;
  border-radius: 4px;
  background: #fff;
  color: #303744;
  font-size: 13px;
  cursor: pointer;
}
.mis-console-danger {
  padding: 0;
  border: 0;
  background: none;
  color: #e0443a;
  font-size: 13px;
  cursor: pointer;
}
.mis-console-links h3 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 24px 0 12px;
  color: #303744;
  font-size: 15px;
  font-weight: 600;
}
.mis-console-empty {
  margin: 0;
  color: #9aa3af;
  font-size: 13px;
}
.mis-console-link {
  margin-bottom: 12px;
  padding: 12px 14px;
  border-radius: 4px;
  background: #f7f9fb;
  color: #303744;
  font-size: 13px;
}
.mis-console-link p {
  margin: 0 0 8px;
}
.mis-console-link-actions {
  display: flex;
  gap: 12px;
}
.mis-console-link-button {
  padding: 0;
  border: 0;
  background: none;
  color: #d9a600;
  font-size: 13px;
  cursor: pointer;
}
.mis-console-approval {
  margin-bottom: 14px;
  padding: 14px 16px;
  border-radius: 6px;
  background: #fff8dc;
  color: #303744;
  font-size: 14px;
}
.mis-console-approval p {
  margin: 0 0 6px;
}
.mis-console-remark {
  color: #697585;
  font-size: 13px;
}
.mis-console-remark small {
  margin-left: 12px;
  color: #9aa3af;
}
</style>
