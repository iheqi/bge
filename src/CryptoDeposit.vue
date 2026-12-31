<script setup>
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import Footer from './Footer.vue'
import { ElMessage } from 'element-plus'
import { computed, ref } from 'vue'
import { InfoFilled } from '@element-plus/icons-vue'
import { i18n, tr } from './i18n'
import { go, routePath } from './route'

const t = (key, params) => i18n.global.t(key, params)

const coins = [
  { symbol: 'ETH', name: '以太坊', glyph: '◆', network: 'eth-', chain: 'ETH', min: 0.00001, confirmations: 12 },
  { symbol: 'BTC', name: 'Bitcoin', glyph: '₿', network: 'btc-', chain: 'BTC', min: 0.00005, confirmations: 2 },
  { symbol: 'USDT', name: '泰达币', glyph: '₮', network: 'trc20-', chain: 'TRC20', min: 10, confirmations: 20 },
  { symbol: 'USDC', name: 'USD Coin', glyph: '$', network: 'erc20-', chain: 'ERC20', min: 10, confirmations: 12 },
  { symbol: 'SOL', name: 'Solana', glyph: '◎', network: 'sol-', chain: 'SOL', min: 0.01, confirmations: 32 },
]
const requested = decodeURIComponent(routePath().split('/deposit/')[1] || 'ETH').toUpperCase()
const coin = ref(coins.some((item) => item.symbol === requested) ? requested : 'ETH')
const active = computed(() => coins.find((item) => item.symbol === coin.value))
const wallet = ref(JSON.parse(localStorage.getItem('bge-wallet-record') || 'null'))
const verified = computed(() => wallet.value?.status === '已认证' && wallet.value?.coin === coin.value)
const records = ref([])

function changeCoin(value) {
  go(`/bge/hk/zh-CN/user/crypto/deposit/${value}`)
}
async function copyAddress() {
  try {
    await navigator.clipboard.writeText(wallet.value?.address ?? '')
  } catch {
    /* The demo keeps working when the clipboard is unavailable. */
  }
  ElMessage.success(t('depositCopied'))
}
</script>

<template>
  <div class="user-page">
    <SiteHeader active="assets" />
    <div class="user-layout">
      <UserSidebar />
      <main class="deposit-main">
        <section class="deposit-box">
          <h1 class="deposit-title">{{ $t('depositTitle') }}</h1>
          <div class="deposit-notice">
            <span class="deposit-notice-icon"><el-icon><InfoFilled /></el-icon></span>{{ $t('text277') }}<a href="/bge/hk/zh-CN/user/payment/crypto">{{ $t('withdrawGoVerify') }}</a>
          </div>
          <div class="deposit-columns">
            <div class="deposit-form">
              <p class="deposit-label">{{ $t('depositCoin') }}</p>
              <el-select
                :model-value="coin"
                class="deposit-select"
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

              <p class="deposit-label deposit-network-label">{{ $t('depositNetworkAddress') }}</p>
              <span class="network-chip">{{ active.network }}</span>

              <div
                v-if="!verified"
                class="deposit-unverified"
              >
                <svg
                  class="deposit-illustration"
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
                  class="deposit-verify"
                  href="/bge/hk/zh-CN/user/payment/crypto/add"
                  >{{ $t('withdrawVerifyNow') }}</a
                >
              </div>

              <div
                v-else
                class="deposit-address"
              >
                <span class="deposit-qr" />
                <div class="deposit-address-info">
                  <p>{{ $t('depositAddressLabel') }}</p>
                  <b>{{ wallet.address }}</b>
                  <button
                    class="deposit-copy"
                    type="button"
                    @click="copyAddress"
                  >
                    {{ $t('depositCopyAddress') }}
                  </button>
                  <small>{{ wallet.remark && wallet.remark !== '—' ? $t('depositRemark', { remark: wallet.remark }) : '' }}</small>
                </div>
              </div>
            </div>

            <div class="deposit-aside">
              <h3>{{ $t('depositNotes') }}</h3>
              <div class="deposit-aside-box">
                <p class="deposit-min">{{ $t('depositMinLabel', { min: active.min, coin }) }}</p>
                <ul>
                  <li>{{ $t('depositNote1', { coin }) }}</li>
                  <li>{{ $t('depositNote2', { confirmations: active.confirmations }) }}</li>
                  <li>{{ $t('depositNote3', { min: active.min, coin }) }}</li>
                  <li>{{ $t('depositNote5') }}</li>
                  <li>{{ $t('depositNote4') }}</li>
                  <li>{{ $t('commonSecurityNote') }}</li>
                </ul>
              </div>
              <h3 class="deposit-faq-title">{{ $t('addressFaqTitle') }}</h3>
              <div class="deposit-aside-box">
                <p class="faq-q">{{ $t('addressFaqQ1') }}</p>
                <p class="faq-a">{{ $t('addressFaqA1') }}</p>
                <p class="faq-q">{{ $t('addressFaqQ2') }}</p>
                <p class="faq-a">{{ $t('addressFaqA2') }}</p>
                <p class="faq-q">{{ $t('addressFaqQ3') }}</p>
                <p class="faq-a">{{ $t('addressFaqA3') }}</p>
              </div>
            </div>
          </div>

          <h2 class="deposit-records-title">{{ $t('depositRecords') }}</h2>
          <div class="deposit-table-head">
            <span>{{ $t('text313') }}</span
            ><span>{{ $t('text314') }}</span><span>{{ $t('text285') }}</span><span>{{ $t('text315') }}</span
            ><span>{{ $t('text063') }}</span><span>{{ $t('text316') }}</span><span>{{ $t('text286') }}</span>
          </div>
          <div
            v-for="(record, index) in records"
            :key="index"
            class="deposit-row"
          >
            <span>{{ record.time }}</span
            ><span>{{ record.coin }}</span
            ><span>{{ record.network }}</span
            ><span>{{ record.amount }}</span
            ><span>{{ record.status }}</span
            ><span>{{ record.from }}</span
            ><span>{{ record.remark }}</span>
          </div>
          <div
            v-if="!records.length"
            class="deposit-empty"
          >
            {{ $t('text066') }}
          </div>
          <p class="deposit-footnote">
            * {{ $t('recordsFootnote') }}
            <a href="/bge/hk/zh-CN/user/report/wallet">{{ $t('recordsLink') }}</a>
          </p>
        </section>
      </main>
    </div>
    <Footer />
  </div>
</template>

<style scoped>
.deposit-main {
  padding: 24px;
  flex: 1;
  min-width: 0;
}
.deposit-box {
  padding: 24px 28px 32px;
  background: #fff;
}
.deposit-title {
  display: flex;
  align-items: center;
  margin: 0 0 30px;
  color: #10151f;
  font-size: 22px;
  font-weight: 600;
  line-height: 30px;
}
.deposit-title::before {
  content: '';
  flex: 0 0 auto;
  width: 8px;
  height: 20px;
  margin-right: 12px;
  border-radius: 4px;
  background: #ffd633;
}
.deposit-notice {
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
.deposit-notice a {
  margin-left: auto;
  color: #dfb200;
  text-decoration: none;
  white-space: nowrap;
}
.deposit-notice-icon {
  display: inline-flex;
  color: #dfb200;
}
.deposit-columns {
  display: flex;
  align-items: flex-start;
  margin-top: 40px;
}
.deposit-form {
  flex: 1;
  min-width: 0;
  padding-right: 48px;
  border-right: 1px solid #f0f2f5;
}
.deposit-aside {
  flex: 1;
  min-width: 0;
  padding-left: 48px;
  align-self: stretch;
}
.deposit-aside h3 {
  margin: 0 0 8px;
  color: #10151f;
  font-size: 18px;
  font-weight: 600;
  line-height: 25px;
}
.deposit-faq-title {
  margin-top: 32px;
}
.deposit-aside-box {
  padding: 16px;
  border-radius: 4px;
  background: #f5f7fa;
  color: #6d7585;
  font-size: 12px;
  line-height: 24px;
}
.deposit-min {
  margin: 0 0 8px;
  color: #dfb200;
  font-size: 14px;
  font-weight: 600;
}
.deposit-aside-box ul {
  margin: 0;
  padding-left: 16px;
  color: #6d7585;
  font-size: 12px;
  line-height: 24px;
}
.deposit-aside-box li {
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
.deposit-label {
  margin: 0 0 8px;
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
}
.deposit-select {
  width: 100%;
}
.deposit-select :deep(.el-select__wrapper) {
  min-height: 48px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}
.deposit-select :deep(.el-select__selected-item) {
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
  font-size: 11px;
  font-style: normal;
}
.coin-option small {
  color: #c0c4cc;
}
.deposit-network-label {
  margin: 32px 0 8px;
}
.network-chip {
  display: inline-flex;
  align-items: center;
  padding: 5px 8px;
  border-radius: 4px;
  background: #f0f2f5;
  color: #131415;
  font-size: 10px;
  line-height: 14px;
}
.deposit-unverified {
  margin-top: 16px;
  border: 1px solid #ebeef5;
  text-align: center;
}
.deposit-illustration {
  display: block;
  margin: 60px auto 0;
  width: 165px;
  height: 123px;
}
.deposit-unverified p {
  width: 346px;
  max-width: 100%;
  margin: 40px auto 0;
  color: #10151f;
  font-size: 22px;
  font-weight: 700;
  line-height: 30px;
}
.deposit-verify {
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
.deposit-verify:hover {
  background: #ebeb34;
}
.deposit-address {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-top: 16px;
  padding: 24px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}
.deposit-qr {
  display: block;
  width: 96px;
  height: 96px;
  flex: 0 0 96px;
  background: repeating-conic-gradient(#111 0 25%, #fff 0 50%) 0/12px 12px;
}
.deposit-address-info {
  min-width: 0;
}
.deposit-address-info p {
  margin: 0 0 8px;
  color: #909399;
  font-size: 12px;
  line-height: 18px;
}
.deposit-address-info b {
  display: block;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
  word-break: break-all;
}
.deposit-copy {
  margin-top: 12px;
  height: 34px;
  padding: 0 18px;
  border: 1px solid #ffff38;
  border-radius: 4px;
  background: #fff;
  color: #dfb200;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}
.deposit-copy:hover {
  background: #fffdf0;
}
.deposit-address-info small {
  display: block;
  margin-top: 12px;
  color: #9fa9bd;
  font-size: 12px;
}
.deposit-records-title {
  display: flex;
  align-items: center;
  margin: 30px 0 0;
  padding: 30px 0;
  color: #10151f;
  font-size: 22px;
  font-weight: 600;
  line-height: 30px;
}
.deposit-records-title::before {
  content: '';
  flex: 0 0 auto;
  width: 8px;
  height: 20px;
  margin-right: 12px;
  border-radius: 4px;
  background: #ffd633;
}
.deposit-table-head,
.deposit-row {
  display: grid;
  grid-template-columns: 1.3fr 0.8fr 0.9fr 1fr 0.8fr 2fr 1fr;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  text-align: center;
}
.deposit-table-head {
  height: 40px;
  background: #f8f9fb;
  color: #6d7585;
  font-size: 12px;
}
.deposit-row {
  min-height: 48px;
  border-bottom: 1px solid #ebeef5;
  color: #6d7585;
  font-size: 14px;
}
.deposit-row span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.deposit-empty {
  padding: 100px 0;
  color: #6d7585;
  font-size: 12px;
  text-align: center;
}
.deposit-footnote {
  margin: 8px 0 0;
  color: #10151f;
  font-size: 12px;
  line-height: 22px;
}
.deposit-footnote a {
  color: #dfb200;
  text-decoration: none;
}
@media (max-width: 1200px) {
  .deposit-columns {
    flex-direction: column;
    gap: 24px;
    align-items: stretch;
  }
  .deposit-form {
    padding-right: 0;
    border-right: 0;
  }
  .deposit-aside {
    padding-left: 0;
  }
}
</style>
