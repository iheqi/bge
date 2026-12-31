<script setup>
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import { tr } from './i18n'
import { ArrowDown, InfoFilled } from '@element-plus/icons-vue'
import { computed, ref } from 'vue'
import WalletAdd from './WalletAdd.vue'
import BankDetail from './BankDetail.vue'
import KycNotice from './KycNotice.vue'
import KycRequired from './KycRequired.vue'
import { ElMessage } from 'element-plus'
import { kycVerified } from './session'
import { currentAccount, readAccountState, writeAccountState } from './demoAccounts'
import PasskeyGuard from './PasskeyGuard.vue'
import { go, routePath } from './route'
function openAdd(href) {
  if (!kycVerified.value) {
    showKycNotice.value = true
    return
  }
  go(href)
}
const crypto = routePath().includes('/crypto')
const addWallet = routePath().includes('/crypto/add')
const bankDetail = routePath().includes('/user/payment/fiat/detail')
// The wallet address and the bank card seen here belong to the signed-in demo account. Adding
// or editing one stores it under that account, so switching accounts shows a different record.
const savedWallet = readAccountState(
  'wallet-record',
  structuredClone(currentAccount.value.payment.wallet),
)
// A deleted record keeps a marker so the seed does not come back on the next load.
const walletRecord = ref(savedWallet?.deleted ? null : savedWallet)
// A client without verification has neither a card nor an address, so the whole module opens on
// the 去认证 prompt rather than on two empty record blocks.
const showKycNotice = ref(!kycVerified.value)
const walletFilterCoin = ref('all')
const walletFilterStatus = ref('all')
const savedBank = readAccountState('bank-record', structuredClone(currentAccount.value.payment.bank))
const bankRecord = ref(savedBank?.deleted ? null : savedBank)
const bankCount = computed(() => (bankRecord.value ? 1 : 0))
// 删除钱包地址 / 银行卡 is intercepted too: the passkey check runs first.
const guardOpen = ref(false)
let pendingDelete = null
function requirePasskey(action) {
  pendingDelete = action
  guardOpen.value = true
}
function runPending() {
  const action = pendingDelete
  pendingDelete = null
  action?.()
}
function goBindPasskey() {
  go('/bge/hk/zh-CN/passkey-pending')
}
function deleteRecord(kind) {
  requirePasskey(() => {
    if (kind === 'wallet') {
      walletRecord.value = null
      writeAccountState('wallet-record', { deleted: true })
    } else {
      bankRecord.value = null
      writeAccountState('bank-record', { deleted: true })
    }
    ElMessage.success(tr('已删除'))
  })
}
const usageCodes = (usage) =>
  (bankRecord.value?.cards || [])
    .filter((card) => card.usage === 'both' || card.usage === usage)
    .map((card) => card.code)
    .join(',') || '—'
</script>
<template>
  <div class="user-page payment-page">
    <SiteHeader active="payment" />
    <div class="user-layout">
      <UserSidebar />
      <main class="payment-main">
        <KycRequired v-if="!kycVerified" />
        <section
          v-else
          class="payment-box"
        >
          <div v-if="!addWallet && !bankDetail" class="payment-tabs">
            <a
              :class="{ active: !crypto }"
              href="/bge/hk/zh-CN/user/payment/fiat"
              >{{ $t('text268') }}</a
            ><a
              :class="{ active: crypto }"
              href="/bge/hk/zh-CN/user/payment/crypto"
              >{{ $t('text269') }}</a
            >
          </div>
          <BankDetail v-if="bankDetail" /><WalletAdd v-else-if="addWallet" /><template v-else-if="!crypto"
            ><div class="payment-title">
              <h2>{{ $t('text268') }} ({{ bankCount }})</h2>
              <a
                class="add-btn"
                href="/bge/hk/zh-CN/user/payment/fiat/detail?type=add"
                @click.prevent="openAdd('/bge/hk/zh-CN/user/payment/fiat/detail?type=add')"
                >{{ $t('text271') }}</a
              >
            </div>
            <div class="payment-head">
              <span>{{ $t('text272') }}</span
              ><span>{{ $t('text273') }}</span
              ><span>{{ $t('text274') }}</span
              ><span>{{ $t('text275') }}</span
              ><span>{{ $t('text276') }}</span
              ><span>{{ $t('text063') }}</span
              ><span>{{ $t('text065') }}</span>
            </div>
            <div v-if="!bankRecord" class="payment-empty">
              ♨<small>{{ $t('text066') }}</small>
            </div>
            <div v-else class="bank-saved-row"><span>{{ bankRecord.account }}</span><span>{{ bankRecord.name }}</span><span>{{ bankRecord.swift || '—' }}</span><span>{{ usageCodes('deposit') }}</span><span>{{ usageCodes('withdraw') }}</span><span class="bank-pending">{{ $t('text396') }}<el-icon><InfoFilled /></el-icon></span><span><a class="bank-edit" href="/bge/hk/zh-CN/user/payment/fiat/detail?type=edit">{{ $t('text397') }}</a><button type="button" class="bank-delete" @click="deleteRecord('bank')">{{ $t('text182') }}</button></span></div>
            <el-pagination
              class="bank-pagination"
              :page-size="10"
              :total="bankCount"
              layout="prev, pager, next"
              :hide-on-single-page="false"
            /></template
          ><template v-else
            ><div class="notice-bar">{{ $t('text277') }}</div>
            <div class="payment-title">
              <h2>{{ $t('text278') }}</h2>
              <a
                class="add-btn"
                href="/bge/hk/zh-CN/user/payment/crypto/add"
                @click.prevent="openAdd('/bge/hk/zh-CN/user/payment/crypto/add')"
                >{{ $t('text279') }}</a
              >
            </div>
            <div class="wallet-filters">
              <el-select v-model="walletFilterCoin" class="wallet-filter-select" aria-label="币种"><el-option label="全部币种" value="all" /><el-option label="ETH" value="ETH" /><el-option label="BTC" value="BTC" /><el-option label="USDT" value="USDT" /><el-option label="USDC" value="USDC" /></el-select><el-select v-model="walletFilterStatus" class="wallet-filter-select" aria-label="状态"><el-option label="全部状态" value="all" /><el-option :label="$t('statusVerified')" value="verified" /><el-option :label="$t('statusUnverified')" value="unverified" /><el-option :label="$t('statusExpired')" value="expired" /></el-select
              ><input :placeholder="$t('text282')" /><button class="search-btn">
                {{ $t('text283') }}
              </button>
            </div>
            <div class="payment-head wallet-columns">
              <span>{{ $t('text284') }}</span
              ><span>{{ $t('text285') }}</span
              ><span>{{ $t('text286') }}</span
              ><span>{{ $t('text287') }}</span
              ><span>{{ $t('text063') }}</span
              ><span>{{ $t('text288') }}</span
              ><span>{{ $t('text065') }}</span>
            </div>
            <div v-if="!walletRecord" class="payment-empty">
              ♨<small>{{ $t('text066') }}</small>
            </div>
            <div v-else class="wallet-saved-row"><span>{{ walletRecord.address.slice(0, 10) }}...{{ walletRecord.address.slice(-8) }}</span><span>{{ walletRecord.network }}</span><span>{{ walletRecord.remark }} ✎</span><span>{{ walletRecord.coin }}</span><span class="wallet-unverified">{{ tr(walletRecord.status) }}</span><span>{{ walletRecord.expires }}</span><span><button class="wallet-action">{{ $t('walletVerifyBtn') }}</button><button class="wallet-delete" @click="deleteRecord('wallet')">{{ $t('text182') }}</button></span></div></template
          >
        </section>
      </main>
    </div>
    <PasskeyGuard
      v-model="guardOpen"
      @approved="runPending"
      @need-bind="goBindPasskey"
    />
    <KycNotice v-model="showKycNotice" />
  </div>
</template>
<style scoped>
.payment-box {
  padding: 24px 24px 40px;
}
.payment-tabs {
  height: auto;
  padding-top: 20px;
  align-items: center;
  border-bottom: 1px solid #e4e7ed;
}
.payment-tabs a {
  padding-bottom: 16px;
  color: #909399;
  font-size: 22px;
  font-weight: 400;
}
.payment-tabs a.active {
  color: #10151f;
  font-weight: 500;
  border-bottom: 2px solid #ffd633;
}
.payment-title {
  min-height: 0;
  margin-top: 4px;
  padding: 17px 0;
}
.payment-title h2 {
  color: #10151f;
  font-size: 18px;
  font-weight: 500;
}
.add-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  min-width: 107px;
  padding: 0 16px;
  border: 1px solid #ffff38;
  border-radius: 4px;
  background: #fff;
  color: #dfb200;
  font-size: 14px;
  font-weight: 500;
}
.add-btn:hover {
  border-color: #ffd633;
  color: #ffd633;
}
.payment-head {
  background: #f8f9fb;
  color: #6d7585;
  font-size: 12px;
}
.payment-empty small {
  color: #6d7585;
  font-size: 12px;
}
.notice-bar {
  margin: 24px 0 32px;
  padding: 16px 20px;
  border: 1px solid #f2d27a;
  background: #fffbe9;
  color: #6d7585;
  font-size: 14px;
  line-height: 22px;
}
.wallet-filters {
  margin: 24px 0;
  gap: 16px;
}
.wallet-filters button,
.wallet-filters input {
  height: 40px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  color: #606266;
  font-size: 14px;
}
.wallet-filters input {
  width: 374px;
}
.wallet-filters input::placeholder {
  color: #c0c4cc;
}
.wallet-filter-select {
  width: 120px;
}
.wallet-filter-select :deep(.el-select__wrapper) {
  min-height: 40px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}
.wallet-filters .search-btn {
  border: 0;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-weight: 500;
}
.wallet-filters .search-btn:hover {
  background: #ebeb34;
}
.bank-saved-row {
  min-height: 48px;
  color: #6d7585;
  font-size: 14px;
}
.bank-pending {
  color: #9fa9bd;
}
.bank-pending .el-icon {
  color: #c0c4cc;
}
.bank-edit {
  color: #dfb200;
}
.bank-delete {
  color: #606266;
}
.bank-pagination {
  margin-top: 25px;
}
.bank-pagination :deep(.el-pager li.is-active) {
  background: #dfb200;
  color: #fff;
}
.wallet-saved-row {
  min-height: 48px;
  color: #6d7585;
  font-size: 14px;
}
.wallet-saved-row > span:first-child {
  color: #10151f;
}
.wallet-unverified {
  color: #d34e47;
}
.wallet-action {
  color: #dfb200;
  font-size: 14px;
}
.wallet-action:hover {
  color: #ffd633;
}
.wallet-delete {
  color: #606266;
  font-size: 14px;
}
.wallet-delete:hover {
  color: #dfb200;
}
</style>
