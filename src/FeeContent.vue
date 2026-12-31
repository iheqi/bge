<script setup>
import { computed, ref } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { tr } from './i18n'
import { currentAccount } from './demoAccounts'
// The tier, its discounts and the volumes come from the signed-in demo account, so switching
// accounts moves both this panel and the 我的费率 column below it.
const plan = currentAccount.value.plan
const level = `Lv ${plan.level}`
const discount = { maker: `${plan.makerDiscount}%`, taker: `${plan.takerDiscount}%` }
const volume = { spot: plan.spotVolume, assets: plan.assetVolume }
// The published rates the tier discount comes off, kept next to the discount that changes them.
// The published table itself lives on the home page; this page only applies the user's discount.
const BASE_FEE = { maker: 0.2, taker: 0.25 }
const rate = (side) => `${Number((BASE_FEE[side] * (1 - plan[`${side}Discount`] / 100)).toFixed(4))}%`
const tabs = [
  ['spot', 'feeTabSpot'],
  ['otc', 'feeTabOtc'],
]
const active = ref('spot')
const search = ref('')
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
].map(([pair, tag]) => ({
  pair,
  tag,
  maker: rate('maker'),
  taker: rate('taker'),
}))
const visibleSpot = computed(() =>
  spotFees.filter((row) => row.pair.includes(search.value.trim().toUpperCase())),
)
// OTC is priced the same way this phase: a two-column rate table off the published numbers, with
// the account's tier discount applied, so the two tabs read alike.
const OTC_BASE = 0.15
const otcFees = [
  ['BTC/USDC', `${OTC_BASE}%`],
  ['ETH/USDC', `${OTC_BASE}%`],
  ['BTC/HKD', '0.10%'],
  ['ETH/HKD', '0.10%'],
  ['USDC/USD', '0.05%'],
  ['BTC/USDT', `${OTC_BASE}%`],
  ['ETH/USDT', `${OTC_BASE}%`],
  ['USDT/USD', '0.05%'],
  ['USDT/HKD', '0.05%'],
].map(([pair, base]) => ({
  pair,
  base,
  buy: `${Number((Number.parseFloat(base) * (1 - plan.takerDiscount / 100)).toFixed(4))}%`,
}))
const visibleOtc = computed(() =>
  otcFees.filter((row) => row.pair.includes(search.value.trim().toUpperCase())),
)
</script>

<template>
  <main class="fee-center">
    <section class="fee-card">
      <div class="fee-head">
        <h1>{{ $t('text418') }}<b>{{ level }}</b></h1>
        <a
          class="fee-link"
          href="/bge/hk/zh-CN/user/fee-standard"
          >{{ $t('text419') }} ›</a
        >
      </div>
      <div class="fee-metrics">
        <div class="fee-metric-group">
          <span class="fee-metric-label">{{ $t('text421') }}</span>
          <div class="fee-metric-row">
            <div>
              <small>{{ $t('text424') }}</small><b>{{ volume.spot }}</b>
            </div>
            <div>
              <small>{{ $t('text425') }}</small><b>{{ volume.assets }}</b>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section
      id="fee-standard"
      class="fee-card fee-standard"
    >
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

      <!-- 折扣比例 applies to both tabs: 现货 and OTC are priced off the published rate less this. -->
      <div class="fee-discount">
        <span class="fee-metric-label">{{ $t('text420') }}</span>
        <div class="fee-metric-row">
          <div>
            <small>{{ $t('text422') }}</small><b>{{ discount.maker }}</b>
          </div>
          <div>
            <small>{{ $t('text423') }}</small><b>{{ discount.taker }}</b>
          </div>
        </div>
      </div>

      <template v-if="active === 'spot'">
        <!-- 只有「我的费率」：基础费率是公开信息，放在首页。表头的小字说明这列已含等级折扣。 -->
        <table class="fee-table fee-table-spot">
          <thead>
            <tr>
              <th class="fee-pair">{{ $t('text432') }}</th>
              <th>{{ $t('text428') }}<small>{{ $t('text430') }} · {{ $t('lvDiscount', { level: plan.level, discount: plan.makerDiscount }) }}</small></th>
              <th>{{ $t('text429') }}<small>{{ $t('text430') }} · {{ $t('lvDiscount', { level: plan.level, discount: plan.takerDiscount }) }}</small></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in visibleSpot"
              :key="row.pair"
            >
              <td class="fee-pair">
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

      <template v-else>
        <!-- OTC 这一期和现货同一种形式：币对 + 两档费率，都是折后价。 -->
        <table class="fee-table">
          <thead>
            <tr>
              <th>{{ $t('text432') }}</th>
              <th>{{ $t('text400') }}<small>{{ $t('text430') }} · {{ $t('lvDiscount', { level: plan.level, discount: plan.takerDiscount }) }}</small></th>
              <th>{{ $t('text401') }}<small>{{ $t('text430') }} · {{ $t('lvDiscount', { level: plan.level, discount: plan.takerDiscount }) }}</small></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in visibleOtc"
              :key="row.pair"
            >
              <td>{{ tr(row.pair) }}</td>
              <td>{{ row.buy }}</td>
              <td>{{ row.buy }}</td>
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
    </section>
  </main>
</template>

<style scoped>
.fee-center {
  flex: 0 1 1200px;
  min-width: 0;
  width: 1200px;
  max-width: 100%;
  margin: 0 auto;
  padding: 64px 0 112px;
  background: transparent;
  color: #10151f;
}
.fee-card {
  padding: 0;
}
.fee-card + .fee-card {
  margin-top: 40px;
}
.fee-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 20px;
}
.fee-head h1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0;
  color: #10151f;
  font-size: 32px;
  font-weight: 500;
  line-height: 48px;
}
.fee-head h1 b {
  border-radius: 8px;
  background: linear-gradient(275deg, #0a0b0c 2.32%, #595a5a 97.91%);
  font-size: 16px;
  font-weight: 500;
  height: 34px;
  padding: 2px 16px;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #ffff38;
  margin-left: 16px;
  font-style: normal;
}
.fee-link {
  font-size: 14px;
  cursor: pointer;
  margin-top: 5px;
  color: #dfb200;
  text-decoration: none;
}
.fee-link:hover {
  color: #b98c00;
}
/* 折扣比例 / 交易量 blocks use the repo's trade-info table palette. */
.fee-metrics {
  margin-top: 40px;
  border: 1px solid #ebeef5;
}
.fee-discount {
  margin-top: 24px;
  border: 1px solid #ebeef5;
}
.fee-metric-label {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  padding: 0 16px;
  border-bottom: 1px solid #ebeef5;
  background: #f8f9fb;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}
.fee-metric-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
}
.fee-metric-row > div {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 12px 16px;
  text-align: center;
}
.fee-metric-row > div + div {
  border-left: 1px solid #ebeef5;
}
.fee-metric-row small {
  display: block;
  color: #6d7585;
  font-size: 14px;
  line-height: 20px;
}
.fee-metric-row b {
  display: block;
  margin-top: 8px;
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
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
.fee-table {
  width: 100%;
  margin-top: 24px;
  border-collapse: collapse;
  border: 1px solid #ebeef5;
  font-size: 14px;
}
.fee-table th {
  height: 48px;
  padding: 4px 14px;
  border: 1px solid #ebeef5;
  background: #f8f9fb;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}
.fee-table th small {
  display: block;
  color: #9fa9bd;
  font-size: 12px;
  font-weight: 400;
}
.fee-table td {
  height: 48px;
  padding: 8px 14px;
  border: 1px solid #ebeef5;
  background: transparent;
  text-align: center;
  color: #10151f;
  font-size: 14px;
}
.fee-table .fee-pair {
  text-align: center;
  color: #10151f;
  font-weight: 400;
}
.fee-table .fee-pair small {
  color: #9fa9bd;
  font-weight: 400;
}
.fee-table .fee-empty {
  height: 120px;
  color: #9fa9bd;
}
@media (max-width: 900px) {
  .fee-center {
    padding: 28px 16px 40px;
  }
  .fee-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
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
