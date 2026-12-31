<script setup>
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import KycNotice from './KycNotice.vue'
import KycRequired from './KycRequired.vue'
import { formatMoney } from './currency'
import { formatCell, i18n, tr } from './i18n'
import Footer from './Footer.vue'
import { ElMessage } from 'element-plus'
import { kycVerified } from './session'
import { Search, Sort } from '@element-plus/icons-vue'
import { computed, ref } from 'vue'
import { currentAccount, demoPrices } from './demoAccounts'
import {
  ORDER_FEED_FIELDS,
  openOrderColumns,
  openOrdersHref,
  openOrdersOf,
  orderFeedOf,
  ordersHref,
} from './dashboardOrders'
import { routeSearch } from './route'
const accountParam = new URLSearchParams(routeSearch()).get('account')
const props = defineProps({ assets: Boolean })
const ACCOUNTS = ['fund', 'otc', 'trade']
const accountTab = ref(
  ACCOUNTS.includes(accountParam) ? accountParam : props.assets ? 'fund' : 'total',
)
const coins = [
  ['$', 'USD', '美元', '法币'],
  ['◆', 'ETH', '以太坊', ''],
  ['$', 'USDC', 'USD Coin', '仅PI'],
  ['₮', 'USDT', '泰达币', '仅PI'],
  ['HK$', 'HKD', '港币', '法币'],
  ['₿', 'BTC', 'Bitcoin', ''],
  ['◎', 'SOL', 'Solana', ''],
]
// Demo balances and USD prices behind the transfer flow, so a transfer always has funds to move.
// Each demo account brings its own balances; the copy is local so a transfer holds for the rest
// of the visit and a reload restores the seeded amounts.
const profile = currentAccount
const prices = demoPrices
const balances = ref(structuredClone(currentAccount.value.balances))
// Rows under this USD value answer the 隐藏小额资产 switch.
const SMALL_ASSET_USD = 10
const hideSmall = ref(false)
const visibleCoins = computed(() =>
  hideSmall.value
    ? coins.filter((coin) => balanceOf(activeAccount.value, coin[1]) * (prices[coin[1]] ?? 0) >= SMALL_ASSET_USD)
    : coins,
)
const activeAccount = computed(() => (ACCOUNTS.includes(accountTab.value) ? accountTab.value : 'fund'))
// 交易账户 split into the OTC desk and the spot book, so the shared tab row and the transfer
// dialog both name the same three accounts.
const ACCOUNT_KEYS = { fund: 'text333', otc: 'accountOtc', trade: 'accountSpot' }
const accountName = (account) => i18n.global.t(ACCOUNT_KEYS[account] ?? 'text333')
// The fee tier, the risk rating and the two limits come from the account slice, so the asset page
// and the fee centre describe the same client.
const plan = computed(() => profile.value.plan)
const frozenOf = (account, symbol) => profile.value.frozen[account]?.[symbol] ?? null
const hkd = (value) =>
  `HKD ${Number(Math.abs(value)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const holdLeft = computed(() => plan.value.holdLimit - plan.value.holdUsed)
const dailyLeft = computed(() => plan.value.dailyLimit - plan.value.dailyUsed)
const balanceOf = (account, symbol) => balances.value[account][symbol] ?? 0
const btcValue = (symbol, amount) => (amount * (prices[symbol] ?? 0)) / prices.BTC
const accountBtc = (account) => coins.reduce((sum, coin) => sum + btcValue(coin[1], balanceOf(account, coin[1])), 0)
const formatAmount = (value) => Number(value ?? 0).toLocaleString('en-US', { maximumFractionDigits: 8 })
const withdrawHref = (symbol) =>
  ['USD', 'HKD'].includes(symbol)
    ? `/bge/hk/zh-CN/user/fiat/withdraw/${symbol}`
    : `/bge/hk/zh-CN/user/crypto/withdraw/${symbol}`
const depositHref = (symbol) =>
  ['USD', 'HKD'].includes(symbol)
    ? `/bge/hk/zh-CN/user/fiat/deposit/${symbol}`
    : `/bge/hk/zh-CN/user/crypto/deposit/${symbol}`
const activeBtc = computed(() => accountBtc(activeAccount.value))
const totalBtc = computed(() => ACCOUNTS.reduce((sum, account) => sum + accountBtc(account), 0))
// The 总览 tab follows the same three tabs; 总资产 is the two accounts added up, so the headline
// here reads the same as the asset page instead of a fixed zero.
const overviewBtc = computed(() =>
  accountTab.value === 'total' ? totalBtc.value : accountBtc(accountTab.value),
)
// The two panels below the overview are a summary of the 订单 module, worked out from that module's
// own rows in dashboardOrders.js so 总览 cannot drift away from what 订单 shows.
const openColumns = openOrderColumns()
const openOrders = computed(() => openOrdersOf(profile.value))
const orderFeed = computed(() => orderFeedOf(profile.value))
const showKycNotice = ref(props.assets && !kycVerified.value)

const transferOpen = ref(false)
const transferFrom = ref('fund')
const transferCoin = ref('BTC')
const transferAmount = ref('')
// 划转 moves between the three accounts. Swapping walks the ring: 资金 → 现货 → OTC → 资金.
const TRANSFER_TARGET = { fund: 'trade', trade: 'otc', otc: 'fund' }
const transferTo = computed(() => TRANSFER_TARGET[transferFrom.value])
const transferAvailable = computed(() => balanceOf(transferFrom.value, transferCoin.value))
const coinOf = (symbol) => coins.find((coin) => coin[1] === symbol) ?? coins[0]

function openTransfer(symbol) {
  transferFrom.value = activeAccount.value
  transferCoin.value = symbol
  transferAmount.value = ''
  transferOpen.value = true
}
function swapTransfer() {
  transferFrom.value = transferTo.value
}
function fillTransferAmount() {
  transferAmount.value = String(transferAvailable.value)
}
function confirmTransfer() {
  const amount = Number(transferAmount.value)
  if (!Number.isFinite(amount) || amount <= 0)
    return ElMessage.warning(i18n.global.t('transferAmountPlaceholder'))
  if (amount > transferAvailable.value)
    return ElMessage.warning(i18n.global.t('insufficientBalance'))
  balances.value[transferFrom.value][transferCoin.value] = transferAvailable.value - amount
  balances.value[transferTo.value][transferCoin.value] = balanceOf(transferTo.value, transferCoin.value) + amount
  transferOpen.value = false
  ElMessage.success(i18n.global.t('transferSuccess'))
}

// 冻结详情 opens a dialog rather than a hover panel: the orders behind a frozen number are a list,
// and a list of orders is read a page at a time.
const FROZEN_PAGE_SIZE = 5
const frozenDialog = ref(null)
const frozenPage = ref(1)
const frozenRows = computed(() => {
  const orders = frozenDialog.value?.orders ?? []
  const start = (frozenPage.value - 1) * FROZEN_PAGE_SIZE
  return orders.slice(start, start + FROZEN_PAGE_SIZE)
})
function openFrozen(account, symbol) {
  const entry = frozenOf(account, symbol)
  if (!entry?.orders.length) return
  frozenDialog.value = { coin: symbol, orders: entry.orders }
  frozenPage.value = 1
}
const frozenKind = (order) =>
  i18n.global.t(order.kind === 'otc' ? 'frozenOtcOrder' : 'frozenSpotOrder')
</script>
<template>
  <div class="user-page">
    <SiteHeader active="assets" />
    <div class="user-layout">
      <UserSidebar v-if="!assets" />
      <main class="user-main">
        <section
          v-if="!assets"
          class="profile"
        >
          <div class="avatar big">
            <img
              src="/avatar.png"
              :alt="$t('text335')"
              width="44"
              height="44"
            />
          </div>
          <div>
            <h3>{{ profile.email }}</h3>
            <p>UID {{ profile.uid }}　<span>▢</span>{{ tr(profile.label) }}</p>
          </div>
        </section>
        <template v-if="!assets"
          ><template v-if="kycVerified"
            ><section class="overview">
            <h2>{{ $t('text337') }}</h2>
            <div class="tabs">
              <b
                :class="{ active: accountTab === 'total' }"
                role="button"
                tabindex="0"
                @click="accountTab = 'total'"
                @keydown.enter="accountTab = 'total'"
              >{{ $t('text338') }}</b
              ><span
                :class="{ active: accountTab === 'fund' }"
                role="button"
                tabindex="0"
                @click="accountTab = 'fund'"
                @keydown.enter="accountTab = 'fund'"
              >{{ $t('text333') }}</span
              ><span
                :class="{ active: accountTab === 'otc' }"
                role="button"
                tabindex="0"
                @click="accountTab = 'otc'"
                @keydown.enter="accountTab = 'otc'"
              >{{ $t('accountOtc') }}</span
              ><span
                :class="{ active: accountTab === 'trade' }"
                role="button"
                tabindex="0"
                @click="accountTab = 'trade'"
                @keydown.enter="accountTab = 'trade'"
              >{{ $t('accountSpot') }}</span>
            </div>
            <p class="label">
              {{ accountTab === 'total' ? $t('text338') : accountName(accountTab) }}{{ $t('text339') }}
            </p>
            <strong
              >{{ overviewBtc.toFixed(8) }} BTC <small
                >≈ {{ formatMoney(overviewBtc * prices.BTC, 'USD', 4) }}</small
              ></strong
            >
            <div>
              <button>{{ $t('text275') }}</button><button class="muted">{{ $t('text276') }}</button>
            </div>
          </section>
          <div class="panels">
            <section>
              <h2>
                {{ $t('text294') }}<a
                  class="panel-more"
                  :href="openOrdersHref"
                  >{{ $t('text340') }}</a
                >
              </h2>
              <el-table
                v-if="openOrders.length"
                :data="openOrders"
                class="panel-table"
                :header-cell-style="{ background: '#fff', color: '#9fa9bd', fontWeight: '400' }"
              >
                <el-table-column
                  v-for="column in openColumns"
                  :key="column.label"
                  :formatter="formatCell"
                  :prop="column.prop"
                  :label="tr(column.label)"
                  :min-width="column.width"
                  align="center"
                />
              </el-table>
              <div
                v-else
                class="empty"
              >
                {{ $t('text066') }}
              </div>
            </section>
            <section>
              <h2>
                {{ $t('text005') }}<a
                  class="panel-more"
                  :href="ordersHref"
                  >{{ $t('text340') }}</a
                >
              </h2>
              <el-table
                v-if="orderFeed.length"
                :data="orderFeed"
                class="panel-table"
                :header-cell-style="{ background: '#fff', color: '#9fa9bd', fontWeight: '400' }"
              >
                <el-table-column
                  :label="tr('类型')"
                  :min-width="90"
                  align="center"
                >
                  <template #default="{ row }">{{ $t(row.kind) }}</template>
                </el-table-column>
                <el-table-column
                  v-for="field in ORDER_FEED_FIELDS"
                  :key="field[0]"
                  :formatter="formatCell"
                  :prop="field[0]"
                  :label="tr(field[1])"
                  :min-width="field[2]"
                  align="center"
                />
              </el-table>
              <div
                v-else
                class="empty"
              >
                {{ $t('text066') }}
              </div>
            </section>
          </div></template
          ><KycRequired v-else /><div v-if="!assets" class="dashboard-cards">
            <section class="dashboard-card activity-card">
              <header><h2>{{ $t('text047') }}</h2><a href="/bge/hk/zh-CN/user/security">{{ $t('text340') }}</a></header>
              <div class="activity-row"><span>OSX Chrome 154.0.0.0<small>2026-10-08 15:33:28</small></span><b>116.49.145.110<small>{{ tr('登录') }}</small></b></div>
              <div class="activity-row"><span>OSX Chrome 152.0.0.0<small>2026-09-23 15:55:22</small></span><b>116.49.145.110<small>{{ tr('登录') }}</small></b></div>
            </section>
            <section class="dashboard-card security-card">
              <header><h2>{{ $t('dashSecurityCenter') }}</h2><a href="/bge/hk/zh-CN/user/security">{{ $t('text340') }}</a></header>
              <div class="security-grid"><a href="/bge/hk/zh-CN/user/security"><b>{{ $t('dashEmailVerify') }}</b><small>{{ tr('更改邮箱') }}</small></a><a href="/bge/hk/zh-CN/user/security"><b>{{ $t('dashPhoneVerify') }}</b><small class="warning">{{ tr('未绑定') }}</small></a><a href="/bge/hk/zh-CN/user/security"><b>{{ $t('dashGaVerify') }}</b><small>{{ tr('更改GA') }}</small></a><a href="/bge/hk/zh-CN/user/security"><b>{{ tr('登录密码') }}</b><small>{{ tr('更改密码') }}</small></a></div>
            </section>
            <section class="dashboard-card quick-links">
              <a href="/bge/hk/zh-CN/user/api"><b>{{ $t('text013') }}</b><span>›</span></a>
              <a href="/bge/hk/zh-CN/user/kyc"><b>{{ $t('text009') }}</b><span>›</span></a>
            </section>
          </div></template
        ><template v-else
          ><!-- The asset module is one page now: the two header menu entries land here and pick
              the account through this tab row instead of a sidebar. The tab sits below the two
              shared modules, right on top of the account it switches. -->
          <template v-if="kycVerified"
            ><section class="asset-banner">
            <span>{{ $t('text341') }}</span
            ><strong
              >{{ totalBtc.toFixed(8) }} BTC <small>≈ {{ formatMoney(totalBtc * prices.BTC, 'USD', 4) }}</small></strong
            ><a>{{ $t('text342') }}</a>
          </section>
          <div class="asset-panels">
            <section class="asset-panel risk-panel">
              <h3>{{ $t('assetRisk') }}</h3>
              <div class="risk-level">
                <b>{{ $t(plan.riskKey) }}</b
                ><span class="risk-bars"
                  ><i
                    v-for="step in 5"
                    :key="step"
                    :class="{ off: step > plan.riskLevel }"
                /></span>
              </div>
              <p class="risk-date">{{ plan.riskDate }}</p>
            </section>
            <section class="asset-panel quota-panel">
              <header>
                <h3>{{ $t('assetQuota') }}</h3>
                <a href="/bge/hk/zh-CN/quote-limit">{{ $t('assetQuotaLink') }}</a>
              </header>
              <div class="quota-grid">
                <div><b>{{ hkd(plan.holdLimit) }}</b><small>{{ $t('assetQuotaHolding') }}</small></div>
                <!-- Negative means the position is already past the limit, which is the only case
                     the red 超出 state is for. -->
                <div><b :class="{ over: holdLeft < 0 }">{{ holdLeft < 0 ? $t('assetQuotaOver') + ' ' : '' }}{{ hkd(holdLeft) }}</b><small>{{ $t('assetQuotaHoldingLeft') }}</small></div>
                <div><b>{{ hkd(plan.dailyLimit) }}</b><small>{{ $t('assetQuotaDaily') }}</small></div>
                <div><b :class="{ over: dailyLeft < 0 }">{{ dailyLeft < 0 ? $t('assetQuotaOver') + ' ' : '' }}{{ hkd(dailyLeft) }}</b><small>{{ $t('assetQuotaDailyLeft') }}</small></div>
              </div>
            </section>
          </div>
          <section class="asset-box">
            <div class="tabs asset-tabs">
              <span
                :class="{ active: accountTab === 'fund' }"
                role="button"
                tabindex="0"
                @click="accountTab = 'fund'"
                @keydown.enter="accountTab = 'fund'"
              >{{ $t('text333') }}</span
              ><span
                :class="{ active: accountTab === 'otc' }"
                role="button"
                tabindex="0"
                @click="accountTab = 'otc'"
                @keydown.enter="accountTab = 'otc'"
              >{{ $t('accountOtc') }}</span
              ><span
                :class="{ active: accountTab === 'trade' }"
                role="button"
                tabindex="0"
                @click="accountTab = 'trade'"
                @keydown.enter="accountTab = 'trade'"
              >{{ $t('accountSpot') }}</span>
            </div>
            <!-- The tab row already names the account, so it carries the heading on its own. -->
            <p class="label">{{ accountName(activeAccount) }}{{ $t('text343') }}</p>
            <strong
              >{{ activeBtc.toFixed(8) }} BTC <small>≈ {{ formatMoney(activeBtc * prices.BTC, 'USD', 4) }}</small></strong
            >
            <div class="asset-tools">
              <el-checkbox
                v-model="hideSmall"
                class="asset-hide-small"
                >{{ $t('hideSmallAssets') }}</el-checkbox
              >
              <div class="search">
                <input :placeholder="$t('text283')" /><el-icon><Search /></el-icon>
              </div>
            </div>
            <div class="coin-head">
              <span>{{ $t('text345') }}</span
              ><span>{{ $t('text346') }}</span
              ><span>{{ $t('text347') }}</span
              ><span>{{ $t('text348') }}</span
              ><span>{{ $t('text065') }}</span>
            </div>
            <div
              v-for="coin in visibleCoins"
              :key="coin[1]"
              class="coin-row"
            >
              <div class="coin-name">
                <i>{{ tr(coin[0]) }}</i
                ><span
                  >{{ tr(coin[1]) }} <em v-if="coin[3]">{{ tr(coin[3]) }}</em
                  ><small>{{ tr(coin[2]) }}</small></span
                >
              </div>
              <b>{{ formatAmount(balanceOf(activeAccount, coin[1])) }}</b
              ><span class="frozen-cell">
                <b class="frozen-value">{{ formatAmount(frozenOf(activeAccount, coin[1])?.amount ?? 0) }}</b
                ><button
                  v-if="frozenOf(activeAccount, coin[1])?.orders.length"
                  type="button"
                  class="frozen-detail"
                  @click="openFrozen(activeAccount, coin[1])"
                >
                  {{ $t('text358') }}
                </button>
              </span>
              <b
                >{{ btcValue(coin[1], balanceOf(activeAccount, coin[1])).toFixed(8) }}<small>≈ {{ formatMoney(balanceOf(activeAccount, coin[1]) * (prices[coin[1]] ?? 0), 'USD', 4) }}</small></b
              >
              <div>
                <a
                  v-if="activeAccount === 'fund'"
                  :href="depositHref(coin[1])"
                  >{{ $t('text275') }}</a
                ><a
                  v-if="activeAccount === 'fund'"
                  :href="withdrawHref(coin[1])"
                  >{{ $t('text276') }}</a
                ><a
                  href="#"
                  @click.prevent="openTransfer(coin[1])"
                  >{{ $t('text309') }}</a
                >
              </div>
            </div>
            <div
              v-if="!visibleCoins.length"
              class="asset-empty"
            >
              {{ $t('text066') }}
            </div>
          </section></template
          ><KycRequired v-else /></template
        >
      </main>
    </div>
    <div
      v-if="transferOpen"
      class="transfer-mask"
      @click.self="transferOpen = false"
    >
      <section
        class="transfer-modal"
        role="dialog"
        aria-modal="true"
        :aria-label="$t('text309')"
      >
        <h2>{{ $t('text309') }}</h2>
        <button
          class="transfer-close"
          type="button"
          :aria-label="$t('text183')"
          @click="transferOpen = false"
        >
          ✕
        </button>
        <a
          class="transfer-records"
          href="/bge/hk/zh-CN/user/report/wallet"
          >{{ $t('transferRecords') }} ›</a
        >
        <div class="transfer-route">
          <div class="route-item">
            <i class="route-dot" /><span>{{ $t('transferFrom') }}</span
            ><b>{{ accountName(transferFrom) }}</b>
          </div>
          <div class="route-item">
            <i class="route-dot dot-to" /><span>{{ $t('transferTo') }}</span
            ><b>{{ accountName(transferTo) }}</b>
          </div>
          <button
            class="route-swap"
            type="button"
            :aria-label="$t('text309')"
            @click="swapTransfer"
          >
            <el-icon><Sort /></el-icon>
          </button>
        </div>
        <p class="transfer-label">{{ $t('text345') }}</p>
        <el-select
          v-model="transferCoin"
          class="transfer-select"
        >
          <template #label="{ value }">
            <span class="transfer-coin"
              ><i>{{ tr(coinOf(value)[0]) }}</i
              ><b>{{ tr(value) }}</b
              ><small>{{ tr(coinOf(value)[2]) }}</small></span
            >
          </template>
          <el-option
            v-for="coin in coins"
            :key="coin[1]"
            :label="coin[1]"
            :value="coin[1]"
          >
            <span class="transfer-coin"
              ><i>{{ tr(coin[0]) }}</i
              ><b>{{ tr(coin[1]) }}</b
              ><small>{{ tr(coin[2]) }}</small></span
            >
          </el-option>
        </el-select>
        <div class="transfer-qty">
          <p class="transfer-label">{{ $t('text315') }}</p>
          <span class="transfer-available"
            >{{ $t('availableBalance') }} {{ formatAmount(transferAvailable) }} {{ transferCoin }}</span
          >
        </div>
        <el-input
          v-model="transferAmount"
          class="transfer-input"
          :placeholder="$t('transferAmountPlaceholder')"
        >
          <template #suffix>
            <button
              class="transfer-all"
              type="button"
              @click="fillTransferAmount"
            >
              {{ $t('text165') }}
            </button>
          </template>
        </el-input>
        <div class="transfer-actions">
          <button
            class="transfer-cancel"
            type="button"
            @click="transferOpen = false"
          >
            {{ $t('text183') }}
          </button>
          <button
            class="transfer-confirm"
            type="button"
            @click="confirmTransfer"
          >
            {{ $t('transferConfirm') }}
          </button>
        </div>
      </section>
    </div>
    <!-- 冻结详情: the list of orders behind one coin's frozen amount, a page at a time. -->
    <el-dialog
      :model-value="!!frozenDialog"
      :title="$t('frozenOrdersTitle')"
      width="640px"
      align-center
      class="frozen-orders-dialog"
      @close="frozenDialog = null"
    >
      <template v-if="frozenDialog">
        <p class="frozen-dialog-caption">
          {{ tr(frozenDialog.coin) }} · {{ $t('text347') }}
          {{ formatAmount(frozenOf(activeAccount, frozenDialog.coin)?.amount ?? 0) }}
        </p>
        <el-table
          :data="frozenRows"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: '400' }"
          :empty-text="$t('text066')"
        >
          <el-table-column
            prop="id"
            :label="$t('frozenOrderId')"
            min-width="180"
          />
          <el-table-column
            :label="$t('frozenOrderType')"
            min-width="120"
          >
            <template #default="{ row }">{{ frozenKind(row) }}</template>
          </el-table-column>
          <el-table-column
            :label="$t('frozenOrderAmount')"
            min-width="150"
          >
            <template #default="{ row }">{{ formatAmount(row.amount) }} {{ tr(frozenDialog.coin) }}</template>
          </el-table-column>
          <el-table-column
            prop="time"
            :label="$t('frozenOrderTime')"
            min-width="170"
          />
        </el-table>
        <el-pagination
          v-model:current-page="frozenPage"
          class="frozen-pagination"
          :page-size="FROZEN_PAGE_SIZE"
          :total="frozenDialog.orders.length"
          layout="prev, pager, next"
          :hide-on-single-page="false"
        />
      </template>
    </el-dialog>
    <KycNotice v-model="showKycNotice" />
    <Footer />
  </div>
</template>

<style scoped>
/* The asset page picks its account with the shared .tabs row instead of the old sidebar. */
.asset-tabs{gap:72px}
.asset-hide-small{--el-checkbox-checked-bg-color:#ffd633;--el-checkbox-checked-input-border-color:#ffd633;--el-checkbox-checked-icon-color:#10151f;--el-checkbox-input-border-color-hover:#dfb200}
.asset-hide-small :deep(.el-checkbox__label){padding-left:10px;color:#10151f;font-size:14px;line-height:26px;border-bottom:1px dashed #424345}
/* Repo TotalAssets.vue risk/limit cards: 8px radius, 24/48 padding, 35:65 split, 4px gutter. */
.asset-panels{display:grid;grid-template-columns:35% 1fr;gap:4px;margin-top:16px}
.asset-empty{padding:0;color:#909399;font-size:14px;line-height:180px;text-align:center}
.asset-panel{padding:24px 48px;border-radius:8px;background:#fff}
.asset-panel h3{margin:0;color:#10151f;font-size:16px;font-weight:500;line-height:24px}
.risk-level{display:flex;align-items:center;gap:0;margin-top:16px}
.risk-level b{color:#10151f;font-size:14px;font-weight:500;line-height:20px}
.risk-bars{display:inline-flex;gap:4px;margin-left:12px}
.risk-bars i{display:block;width:3px;height:12px;background:#ffde5a}
.risk-bars i.off{background:#e4e7ed}
/* A frozen balance carries a 详情 link: the orders behind it open in a dialog, not a tooltip. */
.frozen-cell{display:flex;flex-direction:column;align-items:center;gap:2px}
.frozen-value{color:#10151f}
.frozen-detail{padding:0;border:0;background:none;color:#dfb200;font-size:12px;line-height:1.5;cursor:pointer}
.frozen-detail:hover{color:#e5c133}
.frozen-dialog-caption{margin:0 0 14px;color:#606266;font-size:13px}
.frozen-pagination{justify-content:flex-end;margin-top:16px}
.risk-date{margin:4px 0 0;color:#6d7585;font-size:12px;line-height:18px}
.quota-panel header{display:flex;align-items:center;justify-content:space-between;gap:16px}
.quota-panel header a{color:#dfb200;font-size:14px;font-weight:500;line-height:20px;text-decoration:none}
.quota-panel header a:hover{color:#e5c133}
.quota-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:16px}
.quota-grid b{display:block;color:#10151f;font-size:14px;font-weight:500;line-height:20px}
.quota-grid b.over{color:#eb5074}
.quota-grid small{display:block;margin-top:4px;color:#6d7585;font-size:12px;line-height:18px}
/* Repo AssetsTransfer.vue dialog: 495px, #f7f7f7 route box, #ffff38 primary / #edeff5 info buttons. */
.transfer-mask{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:24px;background:rgb(0 0 0 / 50%)}
.transfer-modal{position:relative;width:495px;max-width:100%;padding:32px 36px 20px;border-radius:2px;background:#fff;box-shadow:0 10px 30px rgb(0 0 0 / 25%)}
.transfer-modal h2{margin:0 0 16px;color:#10151f;font-size:20px;font-weight:500;line-height:30px;text-align:center}
.transfer-close{position:absolute;top:14px;right:20px;padding:0;border:0;background:none;color:#909399;font-size:24px;line-height:1;cursor:pointer}
.transfer-close:hover{color:#606266}
.transfer-records{display:block;margin:0 0 8px;color:#dfb200;font-size:14px;line-height:34px;text-align:right;text-decoration:none}
.transfer-records:hover{color:#e5c133}
.transfer-route{position:relative;display:flex;flex-direction:column;gap:0;padding:0 16px;background:#f7f7f7}
.transfer-route::before{content:'';position:absolute;left:18px;top:32px;bottom:32px;border-left:1px dashed #c0c4cc}
.route-item{position:relative;z-index:1;display:flex;align-items:center;gap:12px;height:52px;color:#c0c4cc;font-size:14px}
.route-item:first-child{border-bottom:1px solid #ebeef5}
.route-item b{color:#10151f;font-weight:400}
.route-dot{width:6px;height:6px;border-radius:50%;background:#5d6183;flex-shrink:0}
.route-dot.dot-to{background:#ffff38}
.route-swap{position:absolute;right:16px;top:50%;display:flex;align-items:center;justify-content:center;width:28px;height:28px;transform:translateY(-50%);border:0;border-radius:50%;background:#ffff38;color:#000;font-size:22px;cursor:pointer}
.route-swap:hover{background:#ebeb34}
.transfer-label{margin:30px 0 8px;color:#10151f;font-size:16px;font-weight:500;line-height:34px}
.transfer-qty{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:30px 0 8px}
.transfer-qty .transfer-label{margin:0}
.transfer-available{color:#606266;font-size:12px}
.transfer-select,.transfer-input{width:100%}
.transfer-select :deep(.el-select__wrapper),.transfer-input :deep(.el-input__wrapper){min-height:40px;border-radius:4px;box-shadow:0 0 0 1px #dcdfe6 inset}
.transfer-input :deep(.el-input__inner){font-size:15px}
.transfer-coin{display:inline-flex;align-items:center;gap:8px}
.transfer-coin i{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#eceff3;color:#606266;font-size:11px;font-style:normal}
.transfer-coin b{color:#10151f;font-weight:400;font-size:15px}
.transfer-coin small{color:#909399;font-size:13px}
.transfer-all{padding:0;border:0;background:none;color:#dfb200;font-size:14px;cursor:pointer}
.transfer-all:hover{color:#e5c133}
.transfer-actions{display:flex;justify-content:space-around;gap:0;margin:40px 0 20px}
.transfer-cancel,.transfer-confirm{min-width:120px;height:40px;padding:0 20px;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer}
.transfer-cancel{border:0;background:#edeff5;color:#10151f}
.transfer-cancel:hover{background:#f1f3f8}
.transfer-confirm{border:1px solid #ffff38;background:#ffff38;color:#10151f}
.transfer-confirm:hover{border-color:#ebeb34;background:#ebeb34}
@media (max-width:700px){.transfer-actions{gap:24px}.transfer-modal{padding:24px 20px 30px}}
</style>
