<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { Search } from '@element-plus/icons-vue'
import SiteHeader from './SiteHeader.vue'
import Footer from './Footer.vue'
import { tr } from './i18n'
import {
  CRYPTO_FUNDING_FEES,
  FIAT_FUNDING_FEES,
  OTC_FEE_PAIRS,
  REFUND_FEES,
  SPOT_FEE_PAIRS,
} from './feeData'
// Standalone fee schedule page (/user/fee-standard), reachable from the fee centre.
const active = ref('spot')
const fundingTab = ref('digital')
const search = ref('')
const tabs = [
  ['spot', 'text460'],
  ['funding', 'text427'],
  ['otc', 'feeTabOtc'],
  ['refund', 'text461'],
]
const spotFees = SPOT_FEE_PAIRS.map(([pair, tag]) => ({
  pair,
  tag,
  maker: '0.20%',
  taker: '0.25%',
}))
const otcFees = OTC_FEE_PAIRS.map(([pair, base]) => ({
  pair,
  buy: `${base.toFixed(2)}%`,
  sell: `${base.toFixed(2)}%`,
}))
const query = computed(() => search.value.trim().toUpperCase())
const visibleSpot = computed(() => spotFees.filter((row) => row.pair.includes(query.value)))
const visibleOtc = computed(() => otcFees.filter((row) => row.pair.includes(query.value)))
const visibleCryptoFunding = computed(() =>
  CRYPTO_FUNDING_FEES.filter((row) => !query.value || row.coin.includes(query.value)),
)
const visibleFiatFunding = computed(() =>
  FIAT_FUNDING_FEES.filter((row) => !query.value || row.coin.includes(query.value)),
)
const visibleRefund = computed(() =>
  REFUND_FEES.filter((row) => !query.value || row.coin.toUpperCase().includes(query.value)),
)
// The underline follows the active tab the way AssetsTabs positions its active bar in the repo.
const tabsEl = ref(null)
const activeBar = ref({ width: '0px', transform: 'translateX(0px)' })
const updateBar = () => {
  nextTick(() => {
    const el = tabsEl.value?.querySelector('.xc-assets-tabs-item.active')
    if (!el) return
    activeBar.value = {
      width: `${el.offsetWidth}px`,
      transform: `translateX(${el.offsetLeft}px)`,
    }
  })
}
watch(active, updateBar)
onMounted(updateBar)
</script>

<template>
  <div class="fee-standard-page">
    <SiteHeader />
    <main class="fee-standard">
      <section class="fee-rank-title">
        <h1>
          <span>{{ $t('text459') }}</span>
        </h1>
      </section>

      <section class="trade-area">
        <div
          ref="tabsEl"
          class="xc-assets-tabs"
        >
          <div
            class="active-bar"
            :style="activeBar"
          ></div>
          <div
            v-for="[value, label] in tabs"
            :key="value"
            class="xc-assets-tabs-item medium"
            :class="{ active: active === value }"
            @click="active = value"
          >
            {{ $t(label) }}
          </div>
        </div>
        <el-input
          v-model="search"
          class="fee-title-search"
          :prefix-icon="Search"
          :placeholder="$t('text283')"
          :aria-label="$t('text283')"
          clearable
        />
      </section>

      <div
        v-if="active === 'spot'"
        class="standard-trade-fee-list"
      >
        <table class="fee-list base-fee">
          <tr>
            <th>{{ $t('text432') }}</th>
            <th>{{ $t('text428') }}</th>
            <th>{{ $t('text429') }}</th>
          </tr>
          <tr
            v-for="row in visibleSpot"
            :key="row.pair"
          >
            <td>
              {{ tr(row.pair) }}
              <span
                v-if="row.tag"
                class="trade-type"
                >({{ tr(row.tag) }})</span
              >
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
        </table>
      </div>

      <div
        v-else-if="active === 'funding'"
        class="fiat-fee-list"
      >
        <ul class="coin-tab-group">
          <li
            :class="{ active: fundingTab === 'digital' }"
            @click="fundingTab = 'digital'"
          >
            {{ $t('text439') }}
          </li>
          <li
            :class="{ active: fundingTab === 'fiat' }"
            @click="fundingTab = 'fiat'"
          >
            {{ $t('text440') }}
          </li>
        </ul>
        <table
          v-if="fundingTab === 'digital'"
          class="fee-list digital"
        >
          <tr>
            <th>{{ $t('text433') }}</th>
            <th>{{ $t('text434') }}</th>
            <th>{{ $t('text435') }}</th>
            <th>{{ $t('text436') }}</th>
            <th>{{ $t('text437') }}</th>
            <th>{{ $t('text438') }}</th>
          </tr>
          <tr
            v-for="row in visibleCryptoFunding"
            :key="row.coin + row.network"
          >
            <td>{{ row.coin }}</td>
            <td>{{ row.network }}</td>
            <td>{{ $t('text441') }}</td>
            <td>{{ row.minDeposit }}</td>
            <td>{{ row.withdrawFee }}</td>
            <td>{{ row.minWithdraw }}</td>
          </tr>
          <tr v-if="!visibleCryptoFunding.length">
            <td
              class="fee-empty"
              colspan="6"
            >
              {{ $t('text066') }}
            </td>
          </tr>
        </table>
        <table
          v-else
          class="fee-list fiat"
        >
          <tr>
            <th>{{ $t('text433') }}</th>
            <th>{{ $t('text465') }}</th>
            <th>{{ $t('text466') }}</th>
            <th>{{ $t('text467') }}</th>
            <th>{{ $t('text468') }}</th>
          </tr>
          <tr
            v-for="row in visibleFiatFunding"
            :key="row.coin"
          >
            <td>{{ row.coin }}</td>
            <td>{{ $t('text441') }}</td>
            <td>{{ row.minDeposit }}</td>
            <td>{{ row.withdrawFee }}</td>
            <td>{{ row.minWithdraw }}</td>
          </tr>
          <tr v-if="!visibleFiatFunding.length">
            <td
              class="fee-empty"
              colspan="5"
            >
              {{ $t('text066') }}
            </td>
          </tr>
        </table>
      </div>

      <div
        v-else-if="active === 'otc'"
        class="standard-trade-fee-list"
      >
        <table class="fee-list base-fee">
          <tr>
            <th>{{ $t('text432') }}</th>
            <th>{{ $t('text400') }}</th>
            <th>{{ $t('text401') }}</th>
          </tr>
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
        </table>
      </div>

      <div
        v-else
        class="fiat-fee-list"
      >
        <div class="xc-kyc-warning">
          <span
            class="xc-kyc-warning-icon"
            aria-hidden="true"
            >⚠</span
          >
          <span>{{ $t('text463') }}</span>
        </div>
        <table class="fee-list refund">
          <tr>
            <th>{{ $t('text433') }}</th>
            <th>{{ $t('text462') }}</th>
          </tr>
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
        </table>
      </div>
    </main>
    <Footer />
  </div>
</template>

<style scoped>
.fee-standard-page {
  min-height: 100vh;
  background: #f6f6f6;
  color: #10151f;
}
.fee-standard {
  width: 1200px;
  max-width: 100%;
  margin: 0 auto;
  padding: 64px 0 112px;
}
.fee-rank-title {
  width: 100%;
}
.fee-rank-title h1 {
  margin: 0;
  font-size: 32px;
  font-weight: 500;
  line-height: 48px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.trade-area {
  position: relative;
  margin-top: 40px;
}
.xc-assets-tabs {
  display: flex;
  align-items: center;
  color: #909399;
  padding-top: 20px;
  border-bottom: solid 1px #e4e7ed;
  position: relative;
}
.active-bar {
  position: absolute;
  bottom: -1px;
  left: 0;
  height: 2px;
  background-color: #ffd633;
  z-index: 1;
  transition: transform 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
  list-style: none;
}
.xc-assets-tabs-item {
  font-size: 22px;
  font-weight: 400;
  padding-bottom: 16px;
  cursor: pointer;
}
.xc-assets-tabs-item + .xc-assets-tabs-item {
  margin-left: 72px;
}
.xc-assets-tabs-item.active {
  color: #10151f;
  font-weight: 500;
}
.xc-assets-tabs-item.medium {
  font-size: 20px;
}
.fee-title-search {
  position: absolute;
  right: 0;
  top: 18px;
  width: 240px;
}
.standard-trade-fee-list .fee-list {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #ebeef5;
  margin-top: 40px;
}
.standard-trade-fee-list .fee-list.base-fee td,
.standard-trade-fee-list .fee-list.base-fee th {
  width: 33.333%;
}
.standard-trade-fee-list .fee-list td,
.standard-trade-fee-list .fee-list th,
.fiat-fee-list .fee-list td,
.fiat-fee-list .fee-list th {
  border: 1px solid #ebeef5;
  text-align: center;
  height: 48px;
  color: #10151f;
}
.standard-trade-fee-list .fee-list th,
.fiat-fee-list .fee-list th {
  background: #f8f9fb;
  font-size: 14px;
  font-weight: 500;
}
.standard-trade-fee-list .fee-list td,
.fiat-fee-list .fee-list td {
  font-size: 14px;
}
.standard-trade-fee-list .trade-type {
  color: #9fa9bd;
}
.fiat-fee-list .coin-tab-group {
  display: flex;
  margin-top: 24px;
  padding: 0;
  list-style: none;
}
.fiat-fee-list .coin-tab-group li {
  display: flex;
  height: 48px;
  padding: 12px 16px;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  color: #9fa9bd;
  margin-right: 8px;
  font-weight: 500;
}
.fiat-fee-list .coin-tab-group li:hover {
  color: #10151f;
}
.fiat-fee-list .coin-tab-group li.active {
  border-radius: 8px;
  background: #f5f7fa;
  color: #10151f;
}
.fiat-fee-list .fee-list {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #ebeef5;
  margin-top: 24px;
}
.fiat-fee-list .fee-list.digital td,
.fiat-fee-list .fee-list.digital th {
  width: 16.66%;
}
.fiat-fee-list .fee-list.fiat td,
.fiat-fee-list .fee-list.fiat th {
  width: 20%;
}
.fiat-fee-list .fee-list.refund td,
.fiat-fee-list .fee-list.refund th {
  width: 50%;
}
.fee-empty {
  height: 120px;
  color: #9fa9bd;
  font-size: 14px;
  font-weight: 400;
}
.xc-kyc-warning {
  margin-top: 24px;
  padding: 16px 20px;
  border: 1px solid #f2d27a;
  background: #fffbe9;
  color: #6d7585;
  font-size: 14px;
  line-height: 22px;
  display: flex;
  gap: 8px;
}
.xc-kyc-warning-icon {
  flex: 0 0 auto;
  color: #e6a23c;
}
@media (max-width: 1240px) {
  .fee-standard {
    padding-left: 24px;
    padding-right: 24px;
  }
}
@media (max-width: 900px) {
  .xc-assets-tabs-item {
    font-size: 16px;
  }
  .xc-assets-tabs-item + .xc-assets-tabs-item {
    margin-left: 24px;
  }
  .fee-title-search {
    position: static;
    width: 100%;
    margin-top: 12px;
  }
  .fee-standard td,
  .fee-standard th {
    font-size: 12px !important;
  }
}
</style>
