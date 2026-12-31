<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { tr } from './i18n'
import { currentAccount } from './demoAccounts'
import { CRYPTO_FUNDING_FEES, FIAT_FUNDING_FEES, OTC_FEE_PAIRS, SPOT_FEE_PAIRS } from './feeData'
// The tier, its discounts and the volumes come from the signed-in demo account, so switching
// accounts moves both this panel and the 我的费率 column below it.
const plan = currentAccount.value.plan
const level = `Lv ${plan.level}`
const volume = { spot: plan.spotVolume, assets: plan.assetVolume }
// The published rates the tier discount comes off, kept next to the discount that changes them.
const BASE_FEE = { maker: 0.2, taker: 0.25 }
const pct = (value) => `${Number(Number(value).toFixed(4))}%`
const discounted = (base, discount) => pct(base * (1 - discount / 100))
const tabs = [
  { value: 'spot', label: 'text426' },
  { value: 'fiat', label: 'text427' },
  { value: 'otc', label: 'feeTabOtc' },
]
const active = ref('spot')
const fiatTab = ref('digital')
const search = ref('')
const spotFees = SPOT_FEE_PAIRS.map(([pair, tag]) => ({
  pair,
  tag,
  myMaker: discounted(BASE_FEE.maker, plan.makerDiscount),
  baseMaker: pct(BASE_FEE.maker),
  myTaker: discounted(BASE_FEE.taker, plan.takerDiscount),
  baseTaker: pct(BASE_FEE.taker),
}))
const otcFees = OTC_FEE_PAIRS.map(([pair, base]) => ({
  pair,
  base: pct(base),
  my: discounted(base, plan.takerDiscount),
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
  <main class="fee-center">
    <section class="fee-rank-title">
      <h1>
        <span>{{ $t('text418') }}</span>
        <i>{{ level }}</i>
      </h1>
      <a
        class="more"
        href="/bge/hk/zh-CN/user/fee-standard"
        >{{ $t('text419') }} ›</a
      >
    </section>

    <table class="trade-info">
      <tr>
        <th
          class="font-spe"
          colspan="2"
        >
          {{ $t('text420') }}
        </th>
        <th
          class="font-spe"
          colspan="2"
        >
          {{ $t('text421') }}
        </th>
      </tr>
      <tr>
        <th>{{ $t('text422') }}</th>
        <th>{{ $t('text423') }}</th>
        <th>{{ $t('text424') }}</th>
        <th>{{ $t('text425') }}</th>
      </tr>
      <tr>
        <td>{{ plan.makerDiscount }}%</td>
        <td>{{ plan.takerDiscount }}%</td>
        <td>{{ volume.spot }}</td>
        <td>{{ volume.assets }}</td>
      </tr>
    </table>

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
          v-for="tab in tabs"
          :key="tab.value"
          class="xc-assets-tabs-item medium"
          :class="{ active: active === tab.value }"
          @click="active = tab.value"
        >
          {{ $t(tab.label) }}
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

    <template v-if="active === 'spot'">
      <table class="fait-fee-list">
        <tr>
          <th
            width="33.3%"
            rowspan="2"
          >
            {{ $t('text432') }}
          </th>
          <th
            width="33.3%"
            colspan="2"
          >
            {{ $t('text428') }}
          </th>
          <th
            width="33.3%"
            colspan="2"
          >
            {{ $t('text429') }}
          </th>
        </tr>
        <tr>
          <th class="small-font">
            <span class="spec-color">{{ $t('text430') }}</span
            ><br />
            <span>{{ $t('lvDiscount', { level: plan.level, discount: plan.makerDiscount }) }}</span>
          </th>
          <th class="small-font">{{ $t('text431') }}</th>
          <th class="small-font">
            <span class="spec-color">{{ $t('text430') }}</span
            ><br />
            <span>{{ $t('lvDiscount', { level: plan.level, discount: plan.takerDiscount }) }}</span>
          </th>
          <th class="small-font">{{ $t('text431') }}</th>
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
          <td>{{ row.myMaker }}</td>
          <td>{{ row.baseMaker }}</td>
          <td>{{ row.myTaker }}</td>
          <td>{{ row.baseTaker }}</td>
        </tr>
        <tr v-if="!visibleSpot.length">
          <td
            class="fee-empty"
            colspan="5"
          >
            {{ $t('text066') }}
          </td>
        </tr>
      </table>
    </template>

    <template v-else-if="active === 'fiat'">
      <div class="fiat-fee-list">
        <ul class="coin-tab-group">
          <li
            :class="{ active: fiatTab === 'digital' }"
            @click="fiatTab = 'digital'"
          >
            {{ $t('text439') }}
          </li>
          <li
            :class="{ active: fiatTab === 'fiat' }"
            @click="fiatTab = 'fiat'"
          >
            {{ $t('text440') }}
          </li>
        </ul>
        <table
          v-if="fiatTab === 'digital'"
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
    </template>

    <template v-else>
      <table class="fait-fee-list">
        <tr>
          <th
            width="33.3%"
            rowspan="2"
          >
            {{ $t('text432') }}
          </th>
          <th
            width="33.3%"
            colspan="2"
          >
            {{ $t('text400') }}
          </th>
          <th
            width="33.3%"
            colspan="2"
          >
            {{ $t('text401') }}
          </th>
        </tr>
        <tr>
          <th class="small-font">
            <span class="spec-color">{{ $t('text430') }}</span
            ><br />
            <span>{{ $t('lvDiscount', { level: plan.level, discount: plan.takerDiscount }) }}</span>
          </th>
          <th class="small-font">{{ $t('text431') }}</th>
          <th class="small-font">
            <span class="spec-color">{{ $t('text430') }}</span
            ><br />
            <span>{{ $t('lvDiscount', { level: plan.level, discount: plan.takerDiscount }) }}</span>
          </th>
          <th class="small-font">{{ $t('text431') }}</th>
        </tr>
        <tr
          v-for="row in visibleOtc"
          :key="row.pair"
        >
          <td>{{ tr(row.pair) }}</td>
          <td>{{ row.my }}</td>
          <td>{{ row.base }}</td>
          <td>{{ row.my }}</td>
          <td>{{ row.base }}</td>
        </tr>
        <tr v-if="!visibleOtc.length">
          <td
            class="fee-empty"
            colspan="5"
          >
            {{ $t('text066') }}
          </td>
        </tr>
      </table>
    </template>
  </main>
</template>

<style scoped>
.fee-center {
  width: 1200px;
  max-width: 100%;
  margin: 0 auto;
  padding: 64px 0 112px;
  color: #10151f;
}
.fee-rank-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
.fee-rank-title h1 i {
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
.fee-rank-title .more {
  font-size: 14px;
  float: right;
  cursor: pointer;
  margin-top: 5px;
  color: #dfb200;
  text-decoration: none;
}
.trade-info {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #ebeef5;
  margin-top: 40px;
}
.trade-info .font-spe {
  font-weight: 500;
}
.trade-info td,
.trade-info th {
  border: 1px solid #ebeef5;
  text-align: center;
  height: 48px;
  color: #10151f;
}
.trade-info th {
  background: #f8f9fb;
}
.trade-info td {
  font-size: 16px;
  font-weight: 500;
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
.fait-fee-list {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #ebeef5;
  margin-top: 24px;
}
.fait-fee-list td,
.fait-fee-list th {
  border: 1px solid #ebeef5;
  text-align: center;
  height: 48px;
  color: #10151f;
}
.fait-fee-list th {
  background: #f8f9fb;
  font-size: 14px;
  font-weight: 500;
}
.fait-fee-list th.small-font {
  font-size: 12px;
  font-weight: 400;
}
.fait-fee-list th.small-font .spec-color {
  color: #9fa9bd;
}
.fait-fee-list td {
  font-size: 14px;
}
.fait-fee-list .trade-type {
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
.fiat-fee-list .fee-list td,
.fiat-fee-list .fee-list th {
  border: 1px solid #ebeef5;
  text-align: center;
  height: 48px;
  color: #10151f;
}
.fiat-fee-list .fee-list th {
  background: #f8f9fb;
  font-size: 14px;
  font-weight: 500;
}
.fiat-fee-list .fee-list td {
  font-size: 14px;
}
.fee-empty {
  height: 120px;
  color: #9fa9bd;
  font-size: 14px;
  font-weight: 400;
}
@media (max-width: 1240px) {
  .fee-center {
    padding-left: 24px;
    padding-right: 24px;
  }
}
@media (max-width: 900px) {
  .fee-rank-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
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
  .trade-info td,
  .trade-info th,
  .fait-fee-list td,
  .fait-fee-list th,
  .fiat-fee-list .fee-list td,
  .fiat-fee-list .fee-list th {
    font-size: 12px;
  }
}
</style>
