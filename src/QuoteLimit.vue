<script setup>
import SiteHeader from './SiteHeader.vue'
import { tr } from './i18n'
import Footer from './Footer.vue'
import { currentAccount } from './demoAccounts'

// The same plan the asset page reads, so the two pages cannot quote different limits.
const plan = currentAccount.value.plan
const hkd = (value) =>
  `${Number(Math.abs(value)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} HKD`
// One decimal, so a day that has barely started still reads as a live figure rather than 0%.
const share = (used, limit) =>
  limit > 0 ? Math.min(Math.round((used / limit) * 1000) / 10, 100) : 0
// The record table carries no currency suffix, so it formats on its own.
const amount = (value) =>
  Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const dailyUsedShare = share(plan.dailyUsed, plan.dailyLimit)
const holdUsedShare = share(plan.holdUsed, plan.holdLimit)
const changes = [
  ['使用额度', '法币购买数字货币（如BTC/USD，ETH/HKD）', '委托发起'],
  ['恢复额度', '数字货币卖出成法币（如BTC/USD，ETH/HKD）', '委托成交'],
  ['恢复额度', '撤销法币购买数字货币(如BTC/USD，ETH/HKD)的委托单', '委托撤销'],
]
</script>

<template>
  <div class="user-page quote-page">
    <SiteHeader active="assets" />
    <main class="quote-main">
      <h1>{{ $t('quotaTitle') }}</h1>
      <div class="quote-columns">
        <div class="quote-body">
          <h2>{{ $t('quotaHoldTitle') }}</h2>
          <ol>
            <li>{{ $t('quotaHoldBody1') }}</li>
            <li>{{ $t('quotaHoldBody2') }}</li>
            <li>{{ $t('quotaHoldBody3') }}</li>
            <li>{{ $t('quotaHoldBody4') }}</li>
          </ol>

          <h2>{{ $t('quotaDailyTitle') }}</h2>
          <ol>
            <li>{{ $t('quotaDailyBody1') }}</li>
            <li>{{ $t('quotaDailyBody2') }}</li>
          </ol>
          <table class="quote-table">
            <thead>
              <tr><th>{{ $t('quotaChange') }}</th><th>{{ $t('quotaAction') }}</th><th>{{ $t('quotaTrigger') }}</th></tr>
            </thead>
            <tbody>
              <tr
                v-for="row in changes"
                :key="row[1]"
              >
                <td>{{ tr(row[0]) }}</td>
                <td>{{ tr(row[1]) }}</td>
                <td>{{ tr(row[2]) }}</td>
              </tr>
            </tbody>
          </table>

          <h2>{{ $t('quotaRecordsTitle') }}</h2>
          <table class="quote-table quote-records">
            <thead>
              <tr>
                <th>{{ $t('text313') }}</th><th>{{ $t('quotaChangeType') }}</th><th>{{ $t('quotaAction') }}</th><th>{{ $t('text247') }}</th><th>{{ $t('quotaChangeAmount') }}</th><th>{{ $t('quotaLeftAmount') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2026-09-01 17:15:03</td>
                <td>{{ tr('每日恢复额度') }}</td>
                <td>—</td>
                <td>—</td>
                <td class="positive">+{{ amount(plan.dailyLimit) }}</td>
                <td>{{ amount(plan.dailyLimit) }}</td>
              </tr>
            </tbody>
          </table>
          <div class="quote-pager">
            <span>‹</span><span class="active">1</span><span>›</span>
          </div>
        </div>

        <div class="quote-aside">
          <section class="quote-card">
            <h3>{{ $t('quotaRiskTitle') }}</h3>
            <dl>
              <div>
                <dt>{{ $t('quotaRiskLevel') }}</dt>
                <dd>{{ $t(plan.riskKey) }} <span class="quote-bars"><i v-for="step in 5" :key="step" :class="{ off: step > plan.riskLevel }" /></span></dd>
              </div>
              <div><dt>{{ $t('quotaAssessedAt') }}</dt><dd>{{ plan.riskDate }}</dd></div>
            </dl>
            <p class="quote-note">{{ $t('quotaRiskNote') }}</p>
          </section>
          <section class="quote-card">
            <h3>{{ $t('assetQuota') }}</h3>
            <p class="quote-meter-title">{{ $t('quotaDailyLimit') }}</p>
            <span class="quote-meter"><i :style="{ width: dailyUsedShare + '%' }" /></span>
            <dl>
              <div>
                <dt>{{ $t('quotaTotal') }}</dt><dd>{{ hkd(plan.dailyLimit) }}</dd>
              </div>
              <div>
                <dt>{{ $t('text266') }} {{ dailyUsedShare }}%</dt><dd>{{ hkd(plan.dailyUsed) }}</dd>
              </div>
              <div>
                <dt>{{ $t('quotaLeft') }}</dt><dd>{{ hkd(plan.dailyLimit - plan.dailyUsed) }}</dd>
              </div>
            </dl>
            <p class="quote-meter-title">{{ $t('quotaPositionLimit') }}</p>
            <span class="quote-meter filled"><i :style="{ width: holdUsedShare + '%' }" /></span>
            <dl>
              <div>
                <dt>{{ $t('quotaTotal') }}</dt><dd>{{ hkd(plan.holdLimit) }}</dd>
              </div>
              <div>
                <dt>{{ $t('text266') }} {{ holdUsedShare }}%</dt><dd>{{ hkd(plan.holdUsed) }}</dd>
              </div>
              <div>
                <dt>{{ $t('quotaLeft') }}</dt><dd :class="{ over: plan.holdLimit - plan.holdUsed < 0 }">{{ plan.holdLimit - plan.holdUsed < 0 ? $t('assetQuotaOver') + ' ' : '' }}{{ hkd(plan.holdLimit - plan.holdUsed) }}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </main>
    <Footer />
  </div>
</template>

<style scoped>
/* Aligned with customer-web pages/quota-limit.vue (.xc-limit-state). */
.quote-page{min-width:1280px;background:#f6f6f6}
.quote-main{width:1200px;max-width:calc(100% - 48px);margin:0 auto;padding:64px 0 112px;color:#10151f}
.quote-main h1{margin:0;color:#10151f;font-size:32px;font-weight:500;line-height:48px}
.quote-columns{display:flex;justify-content:space-between;align-items:flex-start}
.quote-body{width:800px;flex:0 1 800px;min-width:0}
.quote-body h2{margin:64px 0 16px;color:#10151f;font-size:20px;font-weight:500;line-height:30px}
.quote-body h2:first-child{margin-top:64px}
.quote-body ol{margin:16px 0 0;padding-left:20px;color:#6d7585;font-size:14px;line-height:20px}
.quote-body li{margin:16px 0 0}
.quote-body li:first-child{margin-top:0}
/* Custom table in the repo: bordered #ebeef5, #f8f9fb header, 14px/20px cells. */
.quote-table{width:100%;margin-top:16px;border:1px solid #ebeef5;border-collapse:collapse;color:#10151f;font-size:14px}
.quote-table th,.quote-table td{padding:16px;border:1px solid #ebeef5;text-align:center;color:#10151f;font-size:14px;line-height:20px}
.quote-table th{background:#f8f9fb;color:#10151f;font-weight:500;white-space:nowrap}
.quote-table td{font-weight:400}
/* Records table is the repo's el-table: #f5f7fa header, 12px th, 500-weight cells, no borders. */
.quote-records{margin-top:24px;border:0;background:#fff;color:#606266}
.quote-records th,.quote-records td{padding:12px 0;border:0;color:#606266;line-height:23px}
.quote-records th{padding:8px 0;background:#f5f7fa;font-size:12px;font-weight:400}
.quote-records td{height:auto;font-size:14px;font-weight:500}
.quote-records tbody tr:hover td{background:#f5f7fa}
.quote-table .positive{color:#13bd8a}
/* el-pagination is-background: 30x28 blocks, #f4f4f5, active #dfb200 with white text. */
.quote-pager{display:flex;justify-content:center;margin-top:24px;padding:2px 5px}
.quote-pager span{display:inline-flex;align-items:center;justify-content:center;min-width:30px;height:28px;margin:0 5px;border:0;border-radius:2px;background:#f4f4f5;color:#606266;font-size:13px;font-weight:700;line-height:28px}
.quote-pager span:hover{color:#ffd633}
.quote-pager span.active,.quote-pager span.active:hover{background:#dfb200;color:#fff}
.quote-aside{width:360px;flex:0 0 360px;display:flex;flex-direction:column;gap:16px}
.quote-card{width:376px;padding:24px 24px 18px;border:0;border-radius:8px;background:#f8f9fb}
/* Repo aside starts level with the h1 (container top); the demo aside follows the 48px h1, so 112 - 48 = 64. */
.quote-aside .quote-card:first-child{margin-top:64px}
.quote-card h3{margin:0;color:#10151f;font-size:20px;font-weight:500;line-height:30px}
.quote-card dl{margin:10px 0 0}
.quote-card dl > div{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:32px;margin-bottom:0;color:#9fa9bd;font-size:14px;line-height:20px}
.quote-card dt{margin:0;color:#9fa9bd}
.quote-card dd{display:flex;align-items:center;gap:0;margin:0;color:#10151f;font-size:14px;font-weight:500;line-height:20px}
.quote-card dd.over{color:#eb5074}
.quote-bars{display:inline-flex;align-items:center;margin-left:12px;gap:4px}
.quote-bars i{display:block;width:3px;height:12px;background:#ffde5a}
.quote-bars i.off{background:#e4e7ed}
.quote-note{display:flex;align-items:center;min-height:32px;margin:0;color:#9fa9bd;font-size:14px;line-height:20px}
.quote-meter-title{margin:16px 0 0;color:#10151f;font-size:14px;font-weight:500;line-height:20px}
.quote-meter{display:block;height:6px;margin:12px 0 6px;border-radius:3px;background:#e4e7ed}
.quote-meter i{display:block;height:6px;border-radius:3px 0 0 3px;background:#ffff38}
.quote-card .quote-meter + dl{margin-top:0}
@media (max-width:1100px){.quote-columns{flex-direction:column;align-items:stretch}.quote-body{width:auto;flex:1 1 auto}.quote-aside{width:100%;flex:1 1 auto}.quote-aside .quote-card:first-child{margin-top:0}.quote-card{width:auto}.quote-main{width:calc(100% - 40px);max-width:none}}
</style>
