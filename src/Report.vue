<script setup>
import SiteHeader from './SiteHeader.vue'
import KycNotice from './KycNotice.vue'
import KycRequired from './KycRequired.vue'
import { formatCell, tr, i18n } from './i18n'
import { kycVerified } from './session'
import { Tickets, Calendar, Close, UploadFilled } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { computed, ref, watch } from 'vue'
import {
  cancelIntentOrder,
  createIntentOrder,
  intentOrders,
  intentStatuses,
  matchOrders,
  matchStatuses,
  pairOptions,
} from './otcData'
import { currentAccount } from './demoAccounts'
import { detailHref, reportTabs as tabs, splitColumns } from './reportColumns'
import { buildStatementPdf, downloadBlob, statementRows } from './pdf'
import { routePath, routeSearch } from './route'
const t = i18n.global.t
const showKycNotice = ref(!kycVerified.value)
const path = routePath()
const type = path.includes('/wallet')
  ? 'wallet'
  : path.includes('/otc-orders')
    ? 'otc'
    : path.includes('/settle')
      ? 'settle'
      : 'spot'
// A sub page opens on its first tab, unless a detail page sent the reader back to a specific one.
const openedTab = new URLSearchParams(routeSearch()).get('tab')
const pick = (values, fallback) => (values.includes(openedTab) ? openedTab : fallback)
const walletTab = ref(pick(['digital', 'fiat', 'transfer'], 'digital'))
const spotTab = ref(pick(['current', 'history', 'deals'], 'current'))
const otcTab = ref(pick(['intent', 'match'], 'intent'))
const otcPair = ref('all')
const otcDirection = ref('all')
const otcStatus = ref('all')
const settleTab = ref('all')
const walletDirection = ref('deposit')
const walletCoin = ref('all')
const walletStatus = ref('all')
const spotPair = ref('all')
const spotOrderType = ref('all')
const spotSide = ref('all')
const walletRange = ref([])
const otcRange = ref([])
const applied = ref({ spot: [], wallet: [], otc: { pair: 'all', direction: 'all', status: 'all', range: [] } })
function applyFilters() {
  applied.value = {
    ...applied.value,
    wallet: walletRange.value,
    otc: {
      pair: otcPair.value,
      direction: otcDirection.value,
      status: otcStatus.value,
      range: otcRange.value,
    },
  }
}
function inRange(time, range) {
  if (!range || range.length !== 2 || !range[0] || !range[1]) return true
  const day = String(time).slice(0, 10).replaceAll('/', '-')
  return day >= range[0] && day <= range[1]
}
const walletCoins = computed(() => walletTab.value === 'fiat'
  ? ['USD', 'HKD', 'CNY']
  : walletTab.value === 'digital'
    ? ['BTC', 'ETH', 'USDT', 'USDC']
    : ['USD', 'HKD', 'BTC', 'ETH', 'USDT', 'USDC'])
// Every order table is fed by the signed-in demo account, so switching accounts changes the rows.
const account = currentAccount
const rawRows = computed(() => {
  if (type === 'spot') {
    const orders = account.value.spotOrders
    return spotTab.value === 'deals' ? orders.deals : spotTab.value === 'history' ? orders.history : orders.current
  }
  if (type === 'wallet') {
    const records = account.value.walletRecords
    if (walletTab.value === 'fiat') return records.fiat
    if (walletTab.value === 'transfer') return records.transfer
    return records.digital
  }
  const reports = account.value.reports
  return settleTab.value === 'monthly' ? reports.monthly : reports.daily
})
function rowTime(row) {
  const name = String(row[0])
  const day = name.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/)
  if (day) return `${day[1]}-${day[2].padStart(2, '0')}-${day[3].padStart(2, '0')}`
  const month = name.match(/(\d{4})年(\d{1,2})月/)
  if (month) return `${month[1]}-${month[2].padStart(2, '0')}-01`
  return name.slice(0, 10).replaceAll('/', '-')
}
const walletStatusMatches = (status, filter) =>
  filter === 'all' ||
  (filter === 'pending' && status === '处理中') ||
  (filter === 'success' && status === '已成功') ||
  (filter === 'refunded' && status === '已退款') ||
  (filter === 'failed' && status === '已失败') ||
  (filter === 'completed' && status === '已完成') ||
  (filter === 'cancelled' && status === '已取消')
const mockRows = computed(() => {
  let rows = rawRows.value
  if (type === 'wallet' && walletTab.value !== 'transfer') {
    rows = rows.filter((row) => {
      // Black asset and dust deposits stay out of the wallet lists; transfers are unaffected.
      const status = String(row[walletTab.value === 'digital' ? 5 : 6])
      if (['黑资产', '小额粉尘'].includes(status)) return false
      const direction = row[1] === '存款' ? 'deposit' : 'withdraw'
      if (walletDirection.value !== 'all' && direction !== walletDirection.value) return false
      if (walletCoin.value !== 'all' && row[2] !== walletCoin.value) return false
      if (!walletStatusMatches(status, walletStatus.value)) return false
      return true
    })
  }
  const range = applied.value[type]
  if (!range || range.length !== 2 || !range[0] || !range[1]) return rows
  return rows.filter((row) => inRange(rowTime(row), range))
})
function resetWalletFilters() {
  walletCoin.value = 'all'
  walletStatus.value = 'all'
  walletRange.value = []
  applied.value = { ...applied.value, wallet: [] }
}
// The two OTC tabs filter on different vocabularies, so switching one resets the row.
const otcDirections = computed(() => (otcTab.value === 'intent' ? ['买', '卖'] : ['买方', '卖方']))
const otcStatuses = computed(() => (otcTab.value === 'intent' ? intentStatuses : matchStatuses))
function resetOtcFilters() {
  otcPair.value = 'all'
  otcDirection.value = 'all'
  otcStatus.value = 'all'
  otcRange.value = []
  applyFilters()
}
const matchedFilter = () => (order) =>
  (applied.value.otc.pair === 'all' || order.pair === applied.value.otc.pair) &&
  (applied.value.otc.status === 'all' || order.status === applied.value.otc.status) &&
  inRange(order.createTime, applied.value.otc.range)
const visibleIntentOrders = computed(() =>
  intentOrders.value
    .filter(matchedFilter())
    .filter((order) => applied.value.otc.direction === 'all' || order.side === applied.value.otc.direction),
)
const visibleMatchOrders = computed(() =>
  matchOrders.value
    .filter(matchedFilter())
    .filter((order) => applied.value.otc.direction === 'all' || order.role === applied.value.otc.direction),
)
// Cancelling removes the row, so it is only offered while no operator has matched it yet.
// Match orders mirror the console, which offers no way to withdraw one.
const canCancelIntent = (order) => order.status === '待匹配'
async function confirmCancelIntent(order) {
  if (!canCancelIntent(order)) return
  try {
    await ElMessageBox.confirm(t('otcCancelConfirm'), t('otcCancelTitle'), {
      confirmButtonText: t('confirmAction'),
      cancelButtonText: tr('取消'),
      type: 'warning',
    })
  } catch {
    return
  }
  cancelIntentOrder(order)
  ElMessage.success(t('otcCancelDone'))
}
const showIntentForm = ref(false)
const intentPair = ref(pairOptions[0])
const intentSide = ref('buy')
const intentQuantity = ref('')
const intentPrice = ref('')
const intentValidity = ref('24')
const intentRemark = ref('')
const intentCoin = computed(() => intentPair.value.split('/')[0])
const intentPayCoin = computed(() => intentPair.value.split('/')[1])
const canSubmitIntent = computed(() => Boolean(intentQuantity.value && intentPrice.value && intentValidity.value))
function submitIntent() {
  if (!canSubmitIntent.value) return
  createIntentOrder({
    pair: intentPair.value,
    side: intentSide.value,
    quantity: intentQuantity.value,
    price: intentPrice.value,
    validity: intentValidity.value,
    remark: intentRemark.value,
  })
  showIntentForm.value = false
  intentQuantity.value = ''
  intentPrice.value = ''
  intentRemark.value = ''
  otcTab.value = 'intent'
  ElMessage.success(t('otcIntentCreated'))
}
watch(walletTab, resetWalletFilters)
watch(otcTab, resetOtcFilters)
watch(walletDirection, () => { walletStatus.value = 'all' })
const tabKey = computed(() =>
  type === 'spot' ? spotTab.value : type === 'wallet' ? walletTab.value : 'all',
)
const split = computed(() => splitColumns(type, tabKey.value, walletDirection.value))
// The rows are position arrays, so the table is fed by index. The original row index rides along as
// well: a filtered list still has to open the detail page of the row it is showing.
const tableRows = computed(() =>
  mockRows.value.map((row) => {
    const id = rawRows.value.indexOf(row)
    if (type === 'wallet' && walletTab.value === 'digital' && walletDirection.value === 'deposit') {
      // 入金类型 sits after 类型; every later cell shifts one column to the right.
      const cells = {}
      row.forEach((cell, index) => {
        cells[String(index < 2 ? index : index + 1)] = cell
      })
      cells['2'] = account.value.walletRecords.digitalDetail[id]?.depositType ?? '常规'
      return { ...cells, __id: id }
    }
    return {
      ...Object.fromEntries(row.map((cell, index) => [String(index), cell])),
      __id: id,
    }
  }),
)
// Which detail page an action column opens, or null when the row has none.
const detailType = computed(() => {
  if (type === 'spot') return spotTab.value === 'deals' ? null : `spot-${spotTab.value}`
  if (type === 'wallet')
    return ['digital', 'fiat'].includes(walletTab.value) ? `wallet-${walletTab.value}` : null
  return null
})
// 下载 is the statement itself: a real PDF built in the browser from the account's holdings.
function downloadStatement(row) {
  const name = String(row[0])
  const day = rowTime(row).replaceAll('-', '')
  const dayText = day.slice(0, 4) + '-' + day.slice(4, 6) + '-' + day.slice(6, 8)
  downloadBlob(
    buildStatementPdf({
      title: 'BGE Account Statement',
      subtitle: name,
      meta: [
        ['Account', account.value.label],
        ['UID', account.value.uid],
        ['Statement date', dayText],
        ['Currency', 'HKD / USD'],
      ],
      table: {
        head: ['Asset', 'Funding', 'OTC', 'Spot', 'Frozen'],
        rows: statementRows(account.value),
      },
      note: 'Generated by the BGE demo. Figures are simulated and are not a real statement.',
    }),
    `${name}.pdf`,
  )
  ElMessage.success(t('settleDownloaded'))
}

// The console shows a matched order as a two-sided ticket; the list only needs its counterpart.
const matchDetailHref = (row) => detailHref('otc-match', row.orderNo)
</script>
<style scoped>
/* Sidebar follows the repo's assets menu (200px, 32px top offset, 1px divider, #ffff38 active edge). */
.user-layout .order-sidebar {
  flex: 0 0 200px;
  width: 200px;
  padding-top: 32px;
  border-right: 1px solid #ebeef5;
}
.user-layout .order-sidebar a {
  gap: 6px;
  padding: 0 16px 0 39px;
  border-right: 1px solid transparent;
  color: #131415;
  white-space: nowrap;
}
.user-layout .order-sidebar a.sel {
  background: #f7f7f7;
  border-right-color: #ffff38;
}
.user-layout .order-sidebar :deep(.el-icon) {
  font-size: 21px;
}
.report-main {
  min-width: 0;
}
.report-box {
  padding: 20px 24px 100px;
  border-radius: 10px;
}
.order-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 0 0 16px;
  border-bottom: 1px solid #e4e7ed;
}
.order-title {
  margin: 0;
  color: #10151f;
  font-size: 22px;
  font-weight: 500;
  line-height: 30px;
}
/* Repo report index tabs: 16px grey, active 22px/500 gold, bottom-aligned. */
.sub-tabs {
  align-items: flex-end;
  color: #909399;
}
.sub-tabs span {
  line-height: 30px;
}
.sub-tabs span.active {
  color: #dfb200;
  font-weight: 500;
}
.sub-tabs em {
  color: #9fa9bd;
}
/* Repo filter row: 12px gaps, Element default controls, #ffff38 primary and #edeff5 info buttons. */
.filters {
  gap: 12px;
  margin-bottom: 0;
}
.filters .filter-select :deep(.el-select__wrapper) {
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}
.filters .filter-select :deep(.el-select__selected-item) {
  color: #606266;
}
.filters .date-picker :deep(.el-range-input),
.filters .date-picker :deep(.el-range-separator) {
  color: #606266;
}
.filters button.yellow {
  height: 40px;
  border: 1px solid #ffff38;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-weight: 500;
  margin-left: 20px;
}
.filters button.yellow:hover {
  border-color: #ebeb34;
  background: #ebeb34;
}
.filters button:last-child {
  height: 40px;
  border: 0;
  border-radius: 8px;
  background: #edeff5;
  color: #10151f;
  font-weight: 500;
}
.filters button:last-child:hover {
  background: #f1f3f8;
}
/* Repo el-table: 12px #606266 header on #f5f7fa, 500-weight #606266 cells, no row rules. */
.report-table {
  width: 100%;
  margin-top: 22px;
  border-collapse: collapse;
  table-layout: fixed;
  color: #606266;
  font-size: 14px;
  --el-table-border-color: transparent;
}
.report-table :deep(th.el-table__cell) {
  padding: 8px 0;
  background: #f5f7fa;
}
.report-table :deep(th.el-table__cell .cell) {
  color: #606266;
  font-size: 12px;
  font-weight: 400;
}
.report-table :deep(td.el-table__cell) {
  height: 56px;
  border-bottom: none;
  color: #606266;
  font-weight: 500;
}
.report-table :deep(td.el-table__cell .cell) {
  color: #606266;
}
.report-table :deep(.el-table__cell.is-left) {
  text-align: left;
}
.report-table :deep(.el-table__cell.is-right) {
  text-align: right;
}
.report-table :deep(.el-table__inner-wrapper::before) {
  background-color: transparent;
}
.report-table :deep(.el-table__empty-text) {
  font-size: 14px;
  font-weight: 400;
  line-height: 180px;
}
/* Repo pagination: right-aligned 30px square buttons, #f4f4f5 background, 2px radius. */
.pager {
  gap: 10px;
  padding: 66px 0 0;
  color: #606266;
  font-size: 13px;
}
.pager span {
  min-width: 30px;
  height: 30px;
  padding: 0 8px;
  border-radius: 2px;
  background: #f4f4f5;
  color: #606266;
  line-height: 30px;
  text-align: center;
}
.otc-primary{flex:0 0 auto;height:40px;padding:0 20px;border:1px solid #ffff38;border-radius:8px;background:#ffff38;color:#10151f;font-size:14px;font-weight:500;cursor:pointer}
.otc-primary:hover{border-color:#ebeb34;background:#ebeb34}
.otc-primary:disabled{border-color:#ffff38;background:#ffff38;color:#10151f;opacity:.4;cursor:not-allowed}
.otc-cancel{border:0;background:none;color:#dfb200;font-size:14px;cursor:pointer}
.otc-cancel:hover{color:#c99400}
.otc-form-mask{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:24px;background:rgb(0 0 0 / 50%)}
.otc-form-dialog{position:relative;display:flex;flex-direction:column;width:min(720px,calc(100vw - 48px));max-height:calc(100vh - 48px);border-radius:4px;background:#fff;box-shadow:0 2px 12px rgb(0 0 0 / 10%);overflow:hidden}
/* Dialog header follows the repo's el-dialog: white, 20px/500 #10151f title, 24px grey close. */
.otc-form-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:32px 32px 16px;background:#fff;color:#10151f}
.otc-form-head h2{margin:0;color:#10151f;font-size:20px;font-weight:500;line-height:30px}
.otc-close{display:flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:0;background:transparent;color:#909399;font-size:24px;cursor:pointer}
.otc-close:hover{background:transparent;color:#dfb200}
.otc-form{padding:8px 32px 0;overflow:auto}
.otc-form :deep(.el-form-item){margin-bottom:18px}
.otc-form :deep(.el-form-item__label){padding-right:18px;color:#10151f;font-size:16px;font-weight:500;line-height:40px}
.otc-form :deep(.el-input__wrapper),.otc-form :deep(.el-select__wrapper){min-height:40px;border-radius:4px;box-shadow:0 0 0 1px #dcdfe6 inset}
.otc-form :deep(.el-input__wrapper.is-focus),.otc-form :deep(.el-select__wrapper.is-focused){box-shadow:0 0 0 1px #ffd633 inset}
.otc-form :deep(.el-textarea__inner){padding:10px 6px;border-radius:4px;box-shadow:0 0 0 1px #dcdfe6 inset}
.otc-form :deep(.el-radio){margin-right:28px;color:#606266;font-size:14px}
.otc-form :deep(.el-radio__label){padding-left:8px}
.otc-form :deep(.el-radio__input.is-checked .el-radio__inner){border-color:#ffd633;background:#ffd633}
.otc-form :deep(.el-radio__input.is-checked .el-radio__inner::after){background-color:#10151f}
.otc-form :deep(.el-radio__input.is-checked + .el-radio__label){color:#10151f}
.otc-form :deep(.el-input-group__append){padding:0 20px;color:#606266;background:#f5f7fa;border-color:#dcdfe6}
.otc-upload{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 20px;border:1px dashed #dcdfe6;border-radius:4px;background:#fff;color:#dfb200;font-size:14px;cursor:pointer}
.otc-upload:hover{border-color:#ffd633;background:#fffbe6}
.otc-form-actions{display:flex;gap:10px;justify-content:flex-end;margin:8px 0 0;padding:16px 0 32px;border-top:1px solid #ebeef5}
.otc-secondary{min-width:118px;height:40px;border:0;border-radius:8px;background:#edeff5;color:#10151f;font-size:14px;font-weight:500;cursor:pointer}
.otc-secondary:hover{background:#f1f3f8}
/* A cell that opens something, and the label that carries the 新增 chip beside it. */
.row-action{display:inline-block;padding:0 10px;border:0;background:none;color:#dfb200;font-size:14px;text-decoration:none;cursor:pointer}
.row-action:hover{color:#c99400}
.head-with-tag{display:inline-flex;align-items:center;gap:6px}
/* 结单密码 reuses the verify dialog's shell, so its own pieces are declared here too. */
.verify-title{margin:0;color:#10151f;font-size:20px;font-weight:500;text-align:center}
.verify-actions{display:flex;justify-content:center;gap:48px;margin-top:26px}
.verify-confirm{width:120px;height:40px;border:1px solid #ffff38;border-radius:8px;background:#ffff38;color:#10151f;font-size:14px;font-weight:500;cursor:pointer}
.verify-confirm:hover{border-color:#ebeb34;background:#ebeb34}
</style>
<template>
  <div class="user-page report-page">
    <SiteHeader active="report" />
    <div class="user-layout">
      <aside
        class="order-sidebar"
        :aria-label="$t('text293')"
      >
        <a
          v-for="tab in tabs"
          :key="tab[0]"
          :href="tab[2]"
          :class="{ sel: type === tab[0] }"
          :aria-current="type === tab[0] ? 'page' : undefined"
          ><el-icon><Tickets /></el-icon>{{ tr(tab[1])
          }}<em
            v-if="tab[0] === 'otc'"
            class="nav-tag nav-tag-edit"
            >{{ $t('demoTagModified') }}</em
          ></a
        >
      </aside>
      <main class="report-main">
        <!-- An unverified client has no orders of any kind, so the four record pages are all the
             same 去认证 prompt instead of empty tables. -->
        <KycRequired v-if="!kycVerified" />
        <section
          v-else
          class="report-box"
        >
          <div class="order-head">
            <h1 class="order-title">{{ tr(tabs.find((tab) => tab[0] === type)[1]) }}</h1>
            <button v-if="type === 'otc'" class="otc-primary" @click="showIntentForm = true">{{ $t('otcCreateIntent') }}<em class="nav-tag nav-tag-new">{{ $t('demoTagNew') }}</em></button>
          </div>
          <template v-if="type === 'spot'"
            ><div class="sub-tabs">
              <span :class="{ active: spotTab === 'current' }" @click="spotTab = 'current'">{{ $t('text294') }}</span
              ><span :class="{ active: spotTab === 'history' }" @click="spotTab = 'history'">{{ $t('text295') }}</span
              ><span :class="{ active: spotTab === 'deals' }" @click="spotTab = 'deals'">{{ $t('text296') }}</span>
            </div>
            <div v-if="spotTab !== 'deals'" class="filters">
              <el-select v-model="spotPair" class="filter-select" :aria-label="$t('text247')"><el-option :label="$t('otcAllPairs')" value="all" /><el-option label="BTC/USDT" value="BTC/USDT" /><el-option label="ETH/USDT" value="ETH/USDT" /><el-option label="BTC/USD" value="BTC/USD" /></el-select><el-select v-model="spotOrderType" class="filter-select" :aria-label="$t('otcOrderType')"><el-option :label="$t('allOrderTypes')" value="all" /><el-option :label="$t('spotTypeLimit')" value="limit" /><el-option :label="$t('spotTypeMarket')" value="market" /></el-select
              ><button class="yellow">{{ $t('text283') }}</button
              ><button>{{ $t('text299') }}</button>
            </div>
            <div v-else class="filters">
              <el-select v-model="spotPair" class="filter-select" :aria-label="$t('text247')"><el-option :label="$t('otcAllPairs')" value="all" /><el-option label="BTC/USDT" value="BTC/USDT" /><el-option label="ETH/USDT" value="ETH/USDT" /><el-option label="BTC/USD" value="BTC/USD" /></el-select><el-select v-model="spotSide" class="filter-select" :aria-label="$t('text302')"><el-option :label="$t('allSides')" value="all" /><el-option label="买入" value="buy" /><el-option label="卖出" value="sell" /></el-select><button class="yellow">{{ $t('text283') }}</button><button>{{ $t('text299') }}</button>
            </div>
            <div v-if="spotTab === 'current'" class="table-head spot-head">
              <span>{{ $t('text300') }}</span
              ><span>{{ $t('text247') }}</span
              ><span>{{ $t('text301') }}</span
              ><span>{{ $t('text302') }}</span
              ><span>{{ $t('text303') }}</span
              ><span>{{ $t('text304') }}</span
              ><span>{{ $t('text305') }}</span
              ><span>{{ $t('text306') }}</span
              ><span>{{ $t('text065') }}</span>
            </div>
            <div v-else-if="spotTab === 'history'" class="table-head spot-head">
              <span>{{ tr('委托时间') }}</span><span>{{ tr('交易对') }}</span><span>{{ tr('订单类型') }}</span><span>{{ tr('买卖方向') }}</span><span>{{ tr('委托价格') }}</span><span>{{ tr('委托数量') }}</span><span>{{ tr('成交均价') }}</span><span>{{ tr('成交数量') }}</span><span>{{ tr('成交金额') }}</span><span>{{ tr('成交状态') }}</span><span>{{ tr('详情') }}</span>
            </div>
            <div v-else class="table-head spot-head">
              <span>{{ tr('成交时间') }}</span><span>{{ tr('交易对') }}</span><span>{{ tr('买卖方向') }}</span><span>{{ tr('成交价格') }}</span><span>{{ tr('成交数量') }}</span><span>{{ tr('成交金额') }}</span><span>{{ tr('手续费') }}</span><span>{{ tr('成交角色') }}</span>
            </div></template
          ><template v-else-if="type === 'wallet'"
            ><div class="sub-tabs">
              <span :class="{ active: walletTab === 'digital' }" @click="walletTab = 'digital'">{{ $t('text307') }}</span
              ><span :class="{ active: walletTab === 'fiat' }" @click="walletTab = 'fiat'">{{ $t('text308') }}</span
              ><span :class="{ active: walletTab === 'transfer' }" @click="walletTab = 'transfer'">{{ $t('text309') }}</span>
            </div>
            <div class="filters">
              <el-select v-if="['fiat', 'digital'].includes(walletTab)" v-model="walletDirection" :aria-label="$t('walletDirection')" class="filter-select">
                <el-option :label="tr('存款')" value="deposit" />
                <el-option :label="tr('取款')" value="withdraw" />
              </el-select>
              <el-select v-model="walletCoin" :aria-label="$t('text345')" class="filter-select">
                <el-option :label="tr('全部币种')" value="all" />
                <el-option v-for="coin in walletCoins" :key="coin" :label="coin" :value="coin" />
              </el-select>
              <el-select v-if="['fiat', 'digital'].includes(walletTab)" v-model="walletStatus" :aria-label="$t('text063')" class="filter-select">
                <el-option :label="tr('全部状态')" value="all" />
                <template v-if="walletDirection === 'deposit'">
                  <el-option :label="tr('处理中')" value="pending" />
                  <el-option :label="tr('已成功')" value="success" />
                  <el-option :label="tr('已退款')" value="refunded" />
                  <el-option :label="tr('已失败')" value="failed" />
                </template>
                <template v-else>
                  <el-option :label="tr('处理中')" value="pending" />
                  <el-option :label="tr('已完成')" value="completed" />
                  <el-option :label="tr('已取消')" value="cancelled" />
                </template>
              </el-select>
              <el-date-picker
                v-model="walletRange"
                class="date-picker"
                type="daterange"
                value-format="YYYY-MM-DD"
                range-separator="-"
                :start-placeholder="tr('开始日期')"
                :end-placeholder="tr('结束日期')"
                aria-label="日期范围"
              /><button class="yellow" @click="applyFilters">{{ $t('text283') }}</button
              ><button @click="resetWalletFilters">{{ $t('text299') }}</button>
            </div>
            <div v-if="walletTab === 'fiat'" class="table-head wallet-head">
              <span>{{ $t('text313') }}</span
              ><span>{{ $t('text314') }}</span
              ><span>{{ $t('text285') }}</span
              ><span>{{ $t('text315') }}</span
              ><span>{{ $t('text063') }}</span
              ><span>{{ $t('text316') }}</span
              ><span>{{ $t('text286') }}</span>
            </div>
            <div v-else class="table-head wallet-head transfer-head">
              <span>{{ $t('text313') }}</span><span>{{ $t('text314') }}</span><span>{{ $t('text285') }}</span><span>{{ $t('text315') }}</span><span>{{ $t('text316') }}</span>
            </div></template
          ><template v-else-if="type === 'otc'"
            ><div class="sub-tabs">
              <span :class="{ active: otcTab === 'intent' }" @click="otcTab = 'intent'">{{ $t('text317') }}</span
              ><span :class="{ active: otcTab === 'match' }" @click="otcTab = 'match'">{{ $t('text318') }}</span>
            </div>
            <div class="filters">
              <el-select v-model="otcPair" class="filter-select" :aria-label="$t('text247')"><el-option :label="$t('otcAllPairs')" value="all" /><el-option v-for="item in pairOptions" :key="item" :label="item" :value="item" /></el-select><el-select v-model="otcDirection" class="filter-select" :aria-label="$t('otcDirection')"><el-option :label="$t('allSides')" value="all" /><el-option v-for="item in otcDirections" :key="item" :label="tr(item)" :value="item" /></el-select><el-select v-model="otcStatus" class="filter-select" :aria-label="$t('text063')"><el-option :label="$t('otcAllStatus')" value="all" /><el-option v-for="item in otcStatuses" :key="item" :label="tr(item)" :value="item" /></el-select
              ><el-date-picker
                v-model="otcRange"
                class="date-picker"
                type="daterange"
                value-format="YYYY-MM-DD"
                range-separator="-"
                :start-placeholder="$t('otcStartDate')"
                :end-placeholder="$t('otcEndDate')"
                :aria-label="$t('otcStartDate') + ' - ' + $t('otcEndDate')"
              /><button class="yellow" @click="applyFilters">{{ $t('text283') }}</button
              ><button @click="resetOtcFilters">{{ $t('text299') }}</button>
            </div>
            <el-table
              v-if="otcTab === 'intent'"
              :data="visibleIntentOrders"
              class="report-table"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: '400' }"
              :empty-text="$t('text066')"
            >
              <el-table-column prop="orderId" :label="$t('otcOrderId')" min-width="190" align="left" />
              <el-table-column :formatter="formatCell" prop="side" :label="$t('otcDirection')" min-width="90" align="left" />
              <el-table-column :formatter="formatCell" prop="contact" :label="$t('otcOrderType')" min-width="120" align="left" />
              <el-table-column prop="getCoin" :label="$t('text322')" min-width="100" align="left" />
              <el-table-column prop="payCoin" :label="$t('text321')" min-width="100" align="left" />
              <el-table-column prop="amount" :label="$t('text323')" min-width="140" align="left" />
              <el-table-column prop="matched" :label="$t('otcMatchedQty')" min-width="140" align="left" />
              <el-table-column prop="createTime" :label="$t('otcCreateTime')" min-width="170" align="left" />
              <el-table-column :formatter="formatCell" prop="status" :label="$t('text063')" min-width="100" align="left" />
              <!-- The 新增 chip marks the column as a whole: every row here gained a 详情 link. -->
              <el-table-column :label="$t('text065')" width="150" align="left">
                <template #header><span class="head-with-tag">{{ $t('text065') }}<em class="nav-tag nav-tag-new">{{ $t('demoTagNew') }}</em></span></template>
                <template #default="{ row }"><a class="row-action" :href="detailHref('otc-intent', row.orderId)">{{ $t('text358') }}</a><button v-if="canCancelIntent(row)" class="otc-cancel" @click="confirmCancelIntent(row)">{{ $t('otcCancelOrder') }}</button></template>
              </el-table-column>
            </el-table>
            <el-table
              v-else
              :data="visibleMatchOrders"
              class="report-table"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: '400' }"
              :empty-text="$t('text066')"
            >
              <el-table-column prop="orderNo" :label="$t('otcOrderNo')" min-width="190" align="left" />
              <el-table-column :formatter="formatCell" prop="role" :label="$t('otcDirection')" min-width="90" align="left" />
              <el-table-column prop="buyCoin" :label="$t('otcBuyCoin')" min-width="110" align="left" />
              <el-table-column prop="payCoin" :label="$t('text321')" min-width="110" align="left" />
              <el-table-column prop="price" :label="$t('otcMatchPrice')" min-width="130" align="left" />
              <el-table-column prop="qty" :label="$t('otcMatchQty')" min-width="120" align="left" />
              <el-table-column prop="createTime" :label="$t('otcCreateTime')" min-width="170" align="left" />
              <el-table-column :formatter="formatCell" prop="status" :label="$t('text063')" min-width="100" align="left" />
              <el-table-column :label="$t('text065')" width="120" align="left">
                <template #default="{ row }"><a class="row-action" :href="matchDetailHref(row)">{{ $t('text358') }}</a></template>
              </el-table-column>
            </el-table>
            <div class="pager"><span>‹</span><span>1</span><span>›</span></div></template
          ><template v-else
            ><div class="sub-tabs">
              <span :class="{ active: settleTab === 'all' }" @click="settleTab = 'all'">{{ $t('text165') }}</span
              ><span :class="{ active: settleTab === 'daily' }" @click="settleTab = 'daily'">{{ $t('text324') }}</span
              ><span :class="{ active: settleTab === 'monthly' }" @click="settleTab = 'monthly'">{{ $t('text325') }}</span
              ><em>{{ $t('text326') }}</em>
            </div>
            <div class="table-head settle-head">
              <span>{{ $t('text327') }}</span
              ><span>{{ $t('text065') }}</span>
            </div></template
          >
          <el-table v-if="type !== 'otc'" :data="tableRows" class="report-table" :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: '400' }" :empty-text="$t('text066')">
            <el-table-column v-for="(column, index) in split.head" :key="column" :formatter="formatCell" :prop="String(index)" :label="tr(column)" min-width="130" align="left" />
            <!-- The last column of these lists is an action, not a value: 下载 on 结单记录, 详情/查看
                 everywhere else. It links through the row's index in the unfiltered list. -->
            <el-table-column v-if="split.action" :key="split.action" :label="tr(split.action)" min-width="130" :align="type === 'settle' ? 'right' : 'left'">
              <template #default="{ row }">
                <button v-if="type === 'settle'" class="row-action" @click="downloadStatement(row)">{{ $t('downloadBtn') }}</button>
                <a v-else-if="detailType && row.__id >= 0" class="row-action" :href="detailHref(detailType, row.__id)">{{ tr(split.action) }}</a>
                <span v-else>—</span>
              </template>
            </el-table-column>
          </el-table>
          <div v-if="type !== 'otc'" class="pager"><span>‹</span><span>1</span><span>›</span></div>
        </section>
      </main>
    </div>
    <KycNotice v-model="showKycNotice" />
    <footer>
      <div class="footer-inner">
        <a
          class="brand footer-brand"
          href="/bge/hk/zh-CN/"
          ><img
            class="brand-logo brand-logo-full"
            src="/logo-bge.svg"
            alt="BGE"
            width="116"
            height="28"
        /></a>
        <div>
          <h4>{{ $t('text004') }}</h4>
          <a href="/bge/hk/zh-CN/about">{{ $t('text067') }}</a
          ><a href="/bge/hk/zh-CN/security">{{ $t('text068') }}</a>
        </div>
        <div>
          <h4>{{ $t('text069') }}</h4>
          <a href="/bge/hk/zh-CN/otc">{{ $t('text002') }}</a>
        </div>
        <div>
          <h4>{{ $t('text070') }}</h4>
          <a>{{ $t('text071') }}</a
          ><a>{{ $t('text110') }}</a>
        </div>
        <div>
          <h4>{{ $t('text067') }}</h4>
          <a>{{ $t('text072') }}</a>
        </div>
      </div>
    </footer>
    <!-- 创建意向单 follows the console form: the same one-sided order the operators enter. -->
    <div v-if="showIntentForm" class="otc-form-mask" @click.self="showIntentForm = false">
      <section class="otc-form-dialog">
        <header class="otc-form-head">
          <h2>{{ $t('text398') }}</h2>
          <button class="otc-close" :aria-label="$t('text412')" @click="showIntentForm = false"><el-icon><Close /></el-icon></button>
        </header>
        <el-form class="otc-form" label-width="180px" @submit.prevent="submitIntent">
          <el-form-item :label="$t('text247')" required><el-select v-model="intentPair"><el-option v-for="item in pairOptions" :key="item" :label="item" :value="item" /></el-select></el-form-item>
          <el-form-item :label="$t('text399')" required><el-radio-group v-model="intentSide"><el-radio value="buy">{{ $t('text400') }}</el-radio><el-radio value="sell">{{ $t('text401') }}</el-radio></el-radio-group></el-form-item>
          <el-form-item :label="$t('text405')"><el-input :model-value="intentCoin" disabled /></el-form-item>
          <el-form-item :label="$t('text406')" required><el-input v-model="intentQuantity" :placeholder="$t('text414')" /></el-form-item>
          <el-form-item :label="$t('text321')"><el-input :model-value="intentPayCoin" disabled /></el-form-item>
          <el-form-item :label="$t('text407')" required><el-input v-model="intentPrice" :placeholder="$t('text415')"><template #append>{{ intentPayCoin }}</template></el-input></el-form-item>
          <el-form-item :label="$t('text408')"><el-input model-value="0" disabled><template #append>{{ intentPayCoin }}</template></el-input></el-form-item>
          <el-form-item :label="$t('text409')" required><el-input v-model="intentValidity" :placeholder="$t('text416')"><template #prefix><el-icon><Calendar /></el-icon></template></el-input></el-form-item>
          <el-form-item :label="$t('text410')"><el-input v-model="intentRemark" type="textarea" :rows="3" /></el-form-item>
          <el-form-item :label="$t('text411')"><button type="button" class="otc-upload"><el-icon><UploadFilled /></el-icon>{{ $t('text382') }}</button></el-form-item>
          <div class="otc-form-actions"><button type="button" class="otc-secondary" @click="showIntentForm = false">{{ $t('text412') }}</button><button type="button" class="otc-primary" :disabled="!canSubmitIntent" @click="submitIntent">{{ $t('text413') }}</button></div>
        </el-form>
      </section>
    </div>
  </div>
</template>
