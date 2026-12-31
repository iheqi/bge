<script setup>
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import Footer from './Footer.vue'
import { formatMoney } from './currency'
import { ElMessage } from 'element-plus'
import { computed, ref } from 'vue'
import { i18n, tr } from './i18n'
import { InfoFilled } from '@element-plus/icons-vue'
import { go, routePath } from './route'
import PasskeyGuard from './PasskeyGuard.vue'

const t = (key, params) => i18n.global.t(key, params)

const coins = [
  { symbol: 'ETH', name: '以太坊', glyph: '◆', network: 'eth-', chain: 'ETH', fee: 0.0001, min: 0.02, limit: 3952.316221, balance: 2.4 },
  { symbol: 'BTC', name: 'Bitcoin', glyph: '₿', network: 'btc-', chain: 'BTC', fee: 0.00005, min: 0.0005, limit: 100, balance: 0.08 },
  { symbol: 'USDT', name: '泰达币', glyph: '₮', network: 'trc20-', chain: 'TRC20', fee: 10, min: 10, limit: 1000000, balance: 3200 },
  { symbol: 'USDC', name: 'USD Coin', glyph: '$', network: 'erc20-', chain: 'ERC20', fee: 10, min: 10, limit: 500000, balance: 5600 },
  { symbol: 'SOL', name: 'Solana', glyph: '◎', network: 'sol-', chain: 'SOL', fee: 0.001, min: 0.01, limit: 50000, balance: 0.02 },
]
const requested = decodeURIComponent(routePath().split('/withdraw/')[1] || 'ETH').toUpperCase()
const coin = ref(coins.some((item) => item.symbol === requested) ? requested : 'ETH')
const active = computed(() => coins.find((item) => item.symbol === coin.value))
// Demo balances mirror the funding account on /user/assets.
const prices = { ETH: 3450, BTC: 96000, USDT: 1, USDC: 1, SOL: 150 }
const balances = ref(Object.fromEntries(coins.map((item) => [item.symbol, item.balance])))
const wallet = ref(JSON.parse(localStorage.getItem('bge-wallet-record') || 'null'))
const verified = computed(() => wallet.value?.status === '已认证' && wallet.value?.coin === coin.value)
const records = ref([])
const amount = ref('')
const formatAmount = (value) => Number(value ?? 0).toLocaleString('en-US', { maximumFractionDigits: 8 })
const available = computed(() => balances.value[coin.value] ?? 0)
const received = computed(() => Math.max(0, Number(amount.value || 0) - active.value.fee))
const remaining = computed(
  () =>
    active.value.limit -
    records.value.filter((record) => record.coin === coin.value).reduce((sum, record) => sum + record.amount, 0),
)
const feeText = computed(() => `${active.value.fee} ${coin.value}`)

function changeCoin(value) {
  go(`/bge/hk/zh-CN/user/crypto/withdraw/${value}`)
}
function fillAll() {
  amount.value = String(available.value)
}
// 提现 is one of the intercepted operations: the form validates first, then the passkey gate runs
// before anything leaves the account.
const guardOpen = ref(false)
const pendingAmount = ref(0)
function submit() {
  const value = Number(amount.value)
  if (!Number.isFinite(value) || value <= 0) return ElMessage.warning(t('withdrawAmountRequired'))
  if (value < active.value.min) return ElMessage.warning(t('withdrawMinAmount', { min: active.value.min, coin: coin.value }))
  if (value > available.value) return ElMessage.warning(t('insufficientBalance'))
  if (value > remaining.value) return ElMessage.warning(t('withdrawOverQuota'))
  pendingAmount.value = value
  guardOpen.value = true
}
function withdrawApproved() {
  const value = pendingAmount.value
  balances.value[coin.value] = available.value - value
  records.value.unshift({
    time: new Date().toLocaleString('zh-CN', { hour12: false }).replaceAll('/', '-'),
    coin: coin.value,
    network: active.value.network,
    amount: value,
    received: value - active.value.fee,
    status: '处理中',
    address: wallet.value?.address ?? '—',
    remark: wallet.value?.remark || '—',
  })
  amount.value = ''
  ElMessage.success(t('withdrawSubmitted'))
}
function goBindPasskey() {
  go('/bge/hk/zh-CN/passkey-pending')
}
</script>

<template>
  <div class="user-page">
    <SiteHeader active="assets" />
    <div class="user-layout">
      <UserSidebar />
      <main class="withdraw-main">
        <section class="withdraw-box">
          <h1 class="withdraw-title">{{ $t('withdrawTitle') }}</h1>
          <div class="withdraw-notice">
            <span class="withdraw-notice-icon"><el-icon><InfoFilled /></el-icon></span>{{ $t('text277') }}<a href="/bge/hk/zh-CN/user/payment/crypto">{{ $t('withdrawGoVerify') }}</a>
          </div>
          <div class="withdraw-columns">
            <div class="withdraw-form">
              <p class="withdraw-label">{{ $t('withdrawCoin') }}</p>
              <el-select
                :model-value="coin"
                class="withdraw-select"
                @change="changeCoin"
              >
                <el-option
                  v-for="item in coins"
                  :key="item.symbol"
                  :label="item.symbol"
                  :value="item.symbol"
                >
                  <span class="coin-option"><i>{{ item.glyph }}</i>{{ item.symbol }}<small>{{ tr(item.name) }}</small></span>
                </el-option>
              </el-select>

              <div class="withdraw-address-head">
                <p class="withdraw-label">{{ $t('withdrawNetworkAddress') }}</p>
                <a
                  class="withdraw-link"
                  href="/bge/hk/zh-CN/user/payment/crypto"
                  >{{ $t('withdrawAddAddress') }}</a
                >
              </div>
              <div class="withdraw-network">
                <i class="coin-badge">{{ active.glyph }}</i>
                <b>{{ active.network }}</b>
                <span v-if="verified">{{ wallet.address }}</span>
                <span class="withdraw-fee">{{ $t('withdrawFeeLabel') }} {{ feeText }} (≈{{ formatMoney(active.fee * prices[coin], 'USD') }})</span>
              </div>

              <div
                v-if="!verified"
                class="withdraw-unverified"
              >
                <svg
                  class="withdraw-illustration"
                  viewBox="0 0 220 160"
                  aria-hidden="true"
                >
                  <ellipse
                    cx="120"
                    cy="147"
                    rx="72"
                    ry="8"
                    fill="#eef2f7"
                  />
                  <rect
                    x="112"
                    y="26"
                    width="72"
                    height="104"
                    rx="7"
                    fill="#fbfcfe"
                    stroke="#dde4ec"
                    stroke-width="2"
                  />
                  <rect
                    x="124"
                    y="42"
                    width="48"
                    height="30"
                    rx="4"
                    fill="#eaeff5"
                  />
                  <rect
                    x="124"
                    y="84"
                    width="48"
                    height="6"
                    rx="3"
                    fill="#e6ebf2"
                  />
                  <rect
                    x="124"
                    y="97"
                    width="30"
                    height="6"
                    rx="3"
                    fill="#e6ebf2"
                  />
                  <path
                    d="M163 30c6 0 11 5 11 11s-11 20-11 20-11-14-11-20 5-11 11-11z"
                    fill="#f5c518"
                  />
                  <circle
                    cx="163"
                    cy="41"
                    r="4.5"
                    fill="#fff"
                  />
                  <circle
                    cx="66"
                    cy="64"
                    r="13"
                    fill="#2c3a52"
                  />
                  <path
                    d="M46 132c0-24 9-36 20-36s20 12 20 36z"
                    fill="#2c3a52"
                  />
                  <path
                    d="M82 100l32-20"
                    stroke="#2c3a52"
                    stroke-width="10"
                    stroke-linecap="round"
                  />
                  <path
                    d="M60 116h10"
                    stroke="#f5c518"
                    stroke-width="6"
                    stroke-linecap="round"
                  />
                </svg>
                <p>{{ $t('withdrawUnverified', { coin, network: active.network }) }}</p>
                <a
                  class="withdraw-verify"
                  href="/bge/hk/zh-CN/user/payment/crypto/add"
                  >{{ $t('withdrawVerifyNow') }}</a
                >
              </div>

              <template v-else>
                <div class="withdraw-qty">
                  <p class="withdraw-label">{{ $t('text315') }}</p>
                  <span class="withdraw-available">{{ $t('availableBalance') }} {{ formatAmount(available) }} {{ coin }}</span>
                </div>
                <el-input
                  v-model="amount"
                  class="withdraw-input"
                  :placeholder="$t('withdrawAmountRequired')"
                >
                  <template #suffix><button
                    class="withdraw-all"
                    type="button"
                    @click="fillAll"
                  >
                    {{ $t('text165') }}
                  </button></template>
                </el-input>
                <div class="withdraw-summary">
                  <span>{{ $t('withdrawFeeLabel') }} <b>{{ feeText }}</b></span><span>{{ $t('withdrawReceiveAmount') }} <b>{{ formatAmount(received) }} {{ coin }}</b></span>
                </div>
                <button
                  class="withdraw-submit"
                  type="button"
                  @click="submit"
                >
                  {{ $t('withdrawSubmit') }}
                </button>
              </template>
            </div>

            <div class="withdraw-aside">
              <section class="withdraw-card">
                <h3>{{ $t('withdrawNotes') }}</h3>
                <p class="withdraw-quota">
                  {{ $t('withdrawQuota') }}{{ formatAmount(remaining) }}/{{ formatAmount(active.limit) }} {{ coin }}
                </p>
                <ul>
                  <li>{{ $t('withdrawNote1', { chain: active.chain }) }}</li>
                  <li>{{ $t('withdrawMinAmount', { min: active.min, coin }) }}</li>
                  <li>{{ $t('withdrawNote2') }}</li>
                  <li>{{ $t('commonSecurityNote') }}</li>
                </ul>
              </section>
              <section class="withdraw-card">
                <h3>{{ $t('addressFaqTitle') }}</h3>
                <p class="faq-q">{{ $t('addressFaqQ1') }}</p>
                <p class="faq-a">{{ $t('addressFaqA1') }}</p>
                <p class="faq-q">{{ $t('addressFaqQ2') }}</p>
                <p class="faq-a">{{ $t('addressFaqA2') }}</p>
                <p class="faq-q">{{ $t('addressFaqQ3') }}</p>
                <p class="faq-a">{{ $t('addressFaqA3') }}</p>
              </section>
            </div>
          </div>

          <h2 class="withdraw-records-title">{{ $t('withdrawRecords') }}</h2>
          <div class="withdraw-table-head">
            <span>{{ $t('text313') }}</span
            ><span>{{ $t('text314') }}</span><span>{{ $t('text285') }}</span><span>{{ $t('withdrawWithdrawAmount') }}</span
            ><span class="withdraw-th-icon">{{ $t('withdrawReceiveAmount') }}<i class="withdraw-info">ⓘ</i></span
            ><span>{{ $t('text063') }}</span><span>{{ $t('withdrawReceiveAddress') }}</span><span>{{ $t('text286') }}</span
            ><span>{{ $t('text065') }}</span>
          </div>
          <div
            v-for="(record, index) in records"
            :key="index"
            class="withdraw-row"
          >
            <span>{{ record.time }}</span
            ><span>{{ record.coin }}</span
            ><span>{{ record.network }}</span
            ><span>{{ formatAmount(record.amount) }}</span
            ><span>{{ formatAmount(record.received) }}</span
            ><span>{{ tr(record.status) }}</span
            ><span>{{ record.address }}</span
            ><span>{{ record.remark }}</span
            ><span>—</span>
          </div>
          <div
            v-if="!records.length"
            class="withdraw-empty"
          >
            {{ $t('text066') }}
          </div>
          <p class="withdraw-footnote">
            * {{ $t('recordsFootnote') }}
            <a href="/bge/hk/zh-CN/user/report/wallet">{{ $t('recordsLink') }}</a>
          </p>
        </section>
      </main>
    </div>
    <Footer />

    <PasskeyGuard
      v-model="guardOpen"
      @approved="withdrawApproved"
      @need-bind="goBindPasskey"
    />
  </div>
</template>

<style scoped>
.withdraw-main {
  padding: 24px;
  flex: 1;
  min-width: 0;
}
.withdraw-box {
  padding: 24px 28px 32px;
  background: #fff;
}
.withdraw-title {
  display: flex;
  align-items: center;
  margin: 0 0 30px;
  color: #10151f;
  font-size: 22px;
  font-weight: 600;
  line-height: 30px;
}
.withdraw-title::before {
  content: '';
  flex: 0 0 auto;
  width: 8px;
  height: 20px;
  margin-right: 12px;
  border-radius: 4px;
  background: #ffd633;
}
.withdraw-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 20px;
  border: 1px solid #f2d27a;
  background: #fffbe9;
  color: #6d7585;
  font-size: 14px;
  line-height: 22px;
}
.withdraw-notice a {
  margin-left: auto;
  color: #dfb200;
  text-decoration: none;
  white-space: nowrap;
}
.withdraw-notice-icon {
  display: inline-flex;
  color: #dfb200;
}
.withdraw-columns {
  display: flex;
  align-items: flex-start;
  margin-top: 40px;
}
.withdraw-form {
  flex: 1;
  min-width: 0;
  padding-right: 48px;
  border-right: 1px solid #f0f2f5;
}
.withdraw-aside {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 32px;
  padding-left: 48px;
  align-self: stretch;
}
.withdraw-label {
  margin: 0 0 8px;
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
}
.withdraw-select {
  width: 100%;
}
.withdraw-select :deep(.el-select__wrapper) {
  min-height: 48px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}
.withdraw-select :deep(.el-select__selected-item) {
  color: #606266;
}
.coin-option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.coin-option i {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #eceff3;
  color: #8a94a6;
  font-size: 12px;
  font-style: normal;
}
.coin-option small {
  color: #c0c4cc;
}
.withdraw-address-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin: 32px 0 8px;
}
.withdraw-address-head .withdraw-label {
  margin: 0;
}
.withdraw-link {
  color: #dfb200;
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
}
.withdraw-link:hover {
  color: #ffd633;
}
.withdraw-network {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 540px;
  max-width: 100%;
  min-height: 52px;
  margin-bottom: 8px;
  padding: 12px 16px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  color: #10151f;
  font-size: 14px;
}
.withdraw-network b {
  font-weight: 400;
}
.withdraw-network span {
  color: #6d7585;
  font-size: 12px;
}
.withdraw-fee {
  margin-left: auto;
  color: #6d7585;
  white-space: nowrap;
}
.coin-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #fdf3d0;
  color: #dfb200;
  font-size: 12px;
  font-style: normal;
  flex: 0 0 auto;
}
.withdraw-unverified {
  margin-top: 16px;
  border: 1px solid #ebeef5;
  text-align: center;
}
.withdraw-illustration {
  display: block;
  margin: 60px auto 0;
  width: 165px;
  height: 123px;
}
.withdraw-unverified p {
  width: 346px;
  max-width: 100%;
  margin: 40px auto 0;
  color: #10151f;
  font-size: 22px;
  font-weight: 700;
  line-height: 30px;
}
.withdraw-verify {
  display: block;
  height: 52px;
  margin-top: 64px;
  line-height: 52px;
  background: #ffff38;
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;
}
.withdraw-verify:hover {
  background: #ebeb34;
}
.withdraw-qty {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin: 32px 0 8px;
}
.withdraw-qty .withdraw-label {
  margin: 0;
}
.withdraw-available {
  color: #10151f;
  font-size: 12px;
  font-weight: 500;
}
.withdraw-input :deep(.el-input__wrapper) {
  min-height: 48px;
  padding: 0;
  border-radius: 0;
  box-shadow: none;
  border-bottom: 1px solid #dcdfe6;
}
.withdraw-input :deep(.el-input__wrapper:hover) {
  box-shadow: none;
  border-bottom-color: #c0c4cc;
}
.withdraw-input :deep(.el-input__wrapper.is-focus) {
  box-shadow: none;
  border-bottom-color: #ffd633;
}
.withdraw-input :deep(.el-input__inner) {
  color: #10151f;
  font-size: 20px;
  font-weight: 700;
}
.withdraw-input :deep(.el-input__inner::placeholder) {
  color: #c0c4cc;
  font-size: 14px;
  font-weight: 400;
}
.withdraw-all {
  padding: 0;
  border: 0;
  background: none;
  color: #dfb200;
  font-size: 14px;
  cursor: pointer;
}
.withdraw-summary {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: 16px;
  padding: 16px;
  border-radius: 4px;
  background: #f5f7fa;
  color: #6d7585;
  font-size: 12px;
  line-height: 24px;
}
.withdraw-summary b {
  color: #10151f;
  font-weight: 500;
}
.withdraw-submit {
  width: 100%;
  height: 52px;
  margin-top: 24px;
  border: 0;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}
.withdraw-submit:hover {
  background: #ebeb34;
}
.withdraw-card {
  padding: 16px;
  border-radius: 4px;
  background: #f5f7fa;
}
.withdraw-card h3 {
  margin: 0 0 8px;
  color: #10151f;
  font-size: 18px;
  font-weight: 600;
  line-height: 25px;
}
.withdraw-quota {
  margin: 0 0 8px;
  color: #dfb200;
  font-size: 14px;
  font-weight: 600;
}
.withdraw-card ul {
  margin: 0;
  padding-left: 16px;
  color: #6d7585;
  font-size: 12px;
  line-height: 24px;
}
.withdraw-card li {
  margin: 0;
}
.faq-q {
  margin: 0 0 4px;
  color: #dfb200;
  font-size: 14px;
  font-weight: 600;
}
.faq-q::before {
  content: '•';
  margin-right: 6px;
}
.faq-a {
  margin: 0 0 16px;
  color: #6d7585;
  font-size: 12px;
  line-height: 24px;
}
.faq-a:last-child {
  margin-bottom: 0;
}
.withdraw-records-title {
  display: flex;
  align-items: center;
  margin: 30px 0 0;
  padding: 30px 0;
  color: #10151f;
  font-size: 22px;
  font-weight: 600;
  line-height: 30px;
}
.withdraw-records-title::before {
  content: '';
  flex: 0 0 auto;
  width: 8px;
  height: 20px;
  margin-right: 12px;
  border-radius: 4px;
  background: #ffd633;
}
.withdraw-table-head,
.withdraw-row {
  display: grid;
  grid-template-columns: 1.25fr 0.8fr 0.8fr 0.9fr 0.9fr 0.7fr 2fr 0.9fr 0.6fr;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  text-align: center;
}
.withdraw-table-head {
  height: 40px;
  background: #f8f9fb;
  color: #6d7585;
  font-size: 12px;
}
.withdraw-row {
  min-height: 48px;
  border-bottom: 1px solid #ebeef5;
  color: #6d7585;
  font-size: 14px;
}
.withdraw-row span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.withdraw-th-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.withdraw-info {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ffd633;
  color: #fff;
  font-size: 10px;
  font-style: normal;
}
.withdraw-empty {
  padding: 100px 0;
  color: #6d7585;
  font-size: 12px;
  text-align: center;
}
.withdraw-footnote {
  margin: 8px 0 0;
  color: #10151f;
  font-size: 12px;
  line-height: 22px;
}
.withdraw-footnote a {
  color: #dfb200;
  text-decoration: none;
}
@media (max-width: 1200px) {
  .withdraw-columns {
    flex-direction: column;
    gap: 24px;
    align-items: stretch;
  }
  .withdraw-form {
    padding-right: 0;
    border-right: 0;
  }
  .withdraw-aside {
    padding-left: 0;
  }
}
</style>
