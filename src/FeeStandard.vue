<script setup>
import { computed, ref } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { tr } from './i18n'
// Standalone fee schedule page (/user/fee-standard), reachable from the fee centre.
const active = ref('spot')
const fundingTab = ref('crypto')
const search = ref('')
const tabs = [
  ['spot', 'text460'],
  ['funding', 'text427'],
  ['otc', 'text229'],
  ['refund', 'text461'],
]
const spotFees = [
  ['BTC/USDC', '仅PI'],
  ['ETH/USDC', '仅PI'],
  ['BTC/HKD', ''],
  ['ETH/HKD', ''],
  ['USDC/USD', '仅PI'],
  ['BTC/USDT', '仅PI'],
  ['ETH/USDT', '仅PI'],
  ['USDT/USD', '仅PI'],
  ['USDT/HKD', '仅PI'],
].map(([pair, tag]) => ({ pair, tag, maker: '0%', taker: '0.25%' }))
const fundingFees = {
  crypto: [
    ['ETH', 'ETH', '0.00010000', '0.00000000', '0.00400000'],
    ['USDC', 'ETH', '10.00000000', '0.00000000', '10.00000000'],
    ['USDT', 'ETH', '10.00000000', '0.00000000', '10.00000000'],
    ['BTC', 'BTC', '0.00005000', '0.00000000', '0.00012000'],
  ].map(([coin, network, minDeposit, fee, minWithdraw]) => ({ coin, network, minDeposit, fee, minWithdraw })),
  fiat: [
    ['USD', 'USD', '10.00', '0.00', '10.00'],
    ['HKD', 'HKD', '100.00', '0.00', '100.00'],
  ].map(([coin, network, minDeposit, fee, minWithdraw]) => ({ coin, network, minDeposit, fee, minWithdraw })),
}
const refundFees = ['ETH(ERC20)', 'USDC(ERC20)', 'USDT(ERC20)', 'BTC(Bitcoin)'].map((coin) => ({
  coin,
  fee: 'text441',
}))
// OTC keeps the commission split of the previous demo data: buy / sell rate per pair.
const otcFees = [
  ['BTC/USDC', '0.15%', '0.15%'],
  ['ETH/USDC', '0.15%', '0.15%'],
  ['BTC/HKD', '0.10%', '0.10%'],
  ['ETH/HKD', '0.10%', '0.10%'],
  ['USDC/USD', '0.05%', '0.05%'],
  ['BTC/USDT', '0.15%', '0.15%'],
  ['ETH/USDT', '0.15%', '0.15%'],
  ['USDT/USD', '0.05%', '0.05%'],
  ['USDT/HKD', '0.05%', '0.05%'],
].map(([pair, buy, sell]) => ({ pair, buy, sell }))
const funding = computed(() => fundingFees[fundingTab.value])
const visibleSpot = computed(() =>
  spotFees.filter((row) => row.pair.includes(search.value.trim().toUpperCase())),
)
const visibleOtc = computed(() =>
  otcFees.filter((row) => row.pair.includes(search.value.trim().toUpperCase())),
)
const visibleRefund = computed(() =>
  refundFees.filter((row) => row.coin.toUpperCase().includes(search.value.trim().toUpperCase())),
)
</script>

<template>
  <main class="fee-standard">
    <h1>{{ $t('text459') }}</h1>

    <section class="fee-card">
      <div class="fee-standard-head">
        <div class="fee-tabs">
          <button
            v-for="[value, label] in tabs"
            :key="value"
            type="button"
            :class="{ active: active === value }"
            @click="active = value"
          >
            {{ $t(label) }}
          </button>
        </div>
        <el-input
          v-model="search"
          class="fee-search"
          :prefix-icon="Search"
          :placeholder="$t('text283')"
          :aria-label="$t('text283')"
          clearable
        />
      </div>

      <template v-if="active === 'spot'">
        <table class="fee-table">
          <thead>
            <tr>
              <th>{{ $t('text432') }}</th>
              <th>{{ $t('text428') }}</th>
              <th>{{ $t('text429') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in visibleSpot"
              :key="row.pair"
            >
              <td>
                {{ tr(row.pair) }}<small v-if="row.tag">（{{ tr(row.tag) }}）</small>
              </td>
              <td>{{ row.maker }}</td>
              <td>{{ row.taker }}</td>
            </tr>
            <tr v-if="!visibleSpot.length">
              <td
                class="fee-empty"
                colspan="3"
              >
                {{ $t('text066') }}
              </td>
            </tr>
          </tbody>
        </table>
      </template>

      <template v-else-if="active === 'funding'">
        <div class="fee-sub-tabs">
          <button
            type="button"
            :class="{ active: fundingTab === 'crypto' }"
            @click="fundingTab = 'crypto'"
          >
            {{ $t('text439') }}
          </button>
          <button
            type="button"
            :class="{ active: fundingTab === 'fiat' }"
            @click="fundingTab = 'fiat'"
          >
            {{ $t('text440') }}
          </button>
        </div>
        <table class="fee-table">
          <thead>
            <tr>
              <th>{{ $t('text433') }}</th>
              <th>{{ $t('text434') }}</th>
              <th>{{ $t('text435') }}</th>
              <th>{{ $t('text436') }}</th>
              <th>{{ $t('text437') }}</th>
              <th>{{ $t('text438') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in funding"
              :key="row.coin"
            >
              <td>{{ row.coin }}</td>
              <td>{{ row.network }}</td>
              <td>{{ $t('text441') }}</td>
              <td>{{ row.minDeposit }}</td>
              <td>{{ row.fee }}</td>
              <td>{{ row.minWithdraw }}</td>
            </tr>
          </tbody>
        </table>
      </template>

      <template v-else-if="active === 'otc'">
        <table class="fee-table">
          <thead>
            <tr>
              <th>{{ $t('text432') }}</th>
              <th>{{ $t('text400') }}</th>
              <th>{{ $t('text401') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in visibleOtc"
              :key="row.pair"
            >
              <td>{{ tr(row.pair) }}</td>
              <td>{{ row.buy }}</td>
              <td>{{ row.sell }}</td>
            </tr>
            <tr v-if="!visibleOtc.length">
              <td
                class="fee-empty"
                colspan="3"
              >
                {{ $t('text066') }}
              </td>
            </tr>
          </tbody>
        </table>
      </template>

      <template v-else>
        <p class="fee-notice">{{ $t('text463') }}</p>
        <table class="fee-table">
          <thead>
            <tr>
              <th>{{ $t('text433') }}</th>
              <th>{{ $t('text462') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in visibleRefund"
              :key="row.coin"
            >
              <td>{{ row.coin }}</td>
              <td>{{ $t(row.fee) }}</td>
            </tr>
            <tr v-if="!visibleRefund.length">
              <td
                class="fee-empty"
                colspan="2"
              >
                {{ $t('text066') }}
              </td>
            </tr>
          </tbody>
        </table>
      </template>
    </section>
  </main>
</template>

<style scoped>
.fee-standard {
  min-height: calc(100vh - 64px);
  padding: 64px 0 112px;
  background: #f6f6f6;
  color: #10151f;
}
.fee-standard > h1,
.fee-card {
  width: 1200px;
  max-width: calc(100% - 32px);
  margin-left: auto;
  margin-right: auto;
}
.fee-standard > h1 {
  margin-top: 0;
  margin-bottom: 0;
  color: #10151f;
  font-size: 32px;
  font-weight: 500;
  line-height: 48px;
}
.fee-card {
  margin-top: 40px;
  padding: 0;
}
.fee-standard-head {
  position: relative;
  display: block;
}
.fee-tabs {
  display: flex;
  align-items: center;
  color: #909399;
  padding-top: 20px;
  border-bottom: solid 1px #e4e7ed;
  position: relative;
}
.fee-tabs button {
  position: relative;
  padding: 0 0 16px;
  border: 0;
  background: none;
  color: #909399;
  font-size: 20px;
  font-weight: 400;
  cursor: pointer;
}
.fee-tabs button + button {
  margin-left: 72px;
}
.fee-tabs button.active {
  color: #10151f;
  font-weight: 500;
}
.fee-tabs button.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background-color: #ffd633;
}
.fee-search {
  position: absolute;
  right: 0;
  top: 18px;
  width: 240px;
}
.fee-search :deep(.el-input__wrapper) {
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}
.fee-sub-tabs {
  display: flex;
  margin: 24px 0 0;
}
.fee-sub-tabs button {
  display: flex;
  height: 48px;
  padding: 12px 16px;
  justify-content: center;
  align-items: center;
  border: 0;
  background: none;
  color: #9fa9bd;
  margin-right: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.fee-sub-tabs button:hover {
  color: #10151f;
}
.fee-sub-tabs button.active {
  border-radius: 8px;
  background: #f5f7fa;
  color: #10151f;
}
.fee-notice {
  display: flex;
  gap: 8px;
  margin: 24px 0 0;
  padding: 16px 20px;
  border: 1px solid #f2d27a;
  background: #fffbe9;
  color: #6d7585;
  font-size: 14px;
  line-height: 22px;
}
.fee-notice::before {
  content: '⚠';
  flex: 0 0 auto;
  color: #e6a23c;
}
.fee-table {
  width: 100%;
  margin-top: 24px;
  border-collapse: collapse;
  border: 1px solid #ebeef5;
  font-size: 14px;
}
/* fee-standard's spot table starts 40px below the tabs (trade-fee-list); fiat/refund keep 24px. */
.fee-standard-head + .fee-table {
  margin-top: 40px;
}
.fee-standard-head + .fee-table th,
.fee-standard-head + .fee-table td {
  width: 33.333%;
}
/* fiat-fee-list digital table: six equal columns. */
.fee-sub-tabs + .fee-table th,
.fee-sub-tabs + .fee-table td {
  width: 16.666%;
}
.fee-table th {
  height: 48px;
  padding: 8px 14px;
  border: 1px solid #ebeef5;
  background: #f8f9fb;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
}
.fee-table td {
  height: 48px;
  padding: 8px 14px;
  border: 1px solid #ebeef5;
  text-align: center;
  color: #10151f;
  font-size: 14px;
}
.fee-table td small {
  color: #9fa9bd;
}
.fee-table .fee-empty {
  height: 120px;
  color: #9fa9bd;
}
@media (max-width: 900px) {
  .fee-standard {
    padding: 32px 0 48px;
  }
  .fee-tabs {
    flex-wrap: wrap;
  }
  .fee-tabs button {
    font-size: 16px;
  }
  .fee-tabs button + button {
    margin-left: 24px;
  }
  .fee-search {
    position: static;
    width: 100%;
    margin-top: 12px;
  }
  .fee-table {
    font-size: 12px;
  }
}
</style>
