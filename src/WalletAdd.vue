<script setup>
import { computed, ref } from 'vue'
import { ArrowLeft, CopyDocument, Calendar } from '@element-plus/icons-vue'
import { currentAccount, readAccountState, writeAccountState } from './demoAccounts'
import { go } from './route'
import PasskeyGuard from './PasskeyGuard.vue'
import VerifyDialog from './VerifyDialog.vue'
const step = ref(1), coin = ref('ETH'), network = ref('eth-'), address = ref(''), remark = ref(''), confirmed = ref(false)
const amount = '8.76001', fullAddress = computed(() => address.value || '0xbfc541edbc1e0ecaffa71f6371f63998cc64f1f4c')
const canContinue = computed(() => address.value && confirmed.value)
// 绑定钱包地址 goes through the passkey check before the address is stored.
const guardOpen = ref(false)
const fallbackOpen = ref(false)
function goBindPasskey() {
  go('/bge/hk/zh-CN/user/security/passkey-manage?force=1')
}
// The address is stored per demo account, so each profile keeps its own withdrawal record.
function next() { if (canContinue.value) guardOpen.value = true }
function commitNext() { writeAccountState('wallet-record', { address: address.value, network: network.value, remark: remark.value || '—', coin: coin.value, status: '未认证', expires: '-' }); step.value = 2 }
function back() { go('/bge/hk/zh-CN/user/payment/crypto') }
// Demo shortcut: mark the stored address as verified and continue on the withdrawal page.
function finish() {
  const record = readAccountState('wallet-record', currentAccount.value.payment.wallet)
  if (record) writeAccountState('wallet-record', { ...record, status: '已认证' })
  go(`/bge/hk/zh-CN/user/crypto/withdraw/${coin.value}`)
}
</script>
<template><section class="wallet-add"><div class="wallet-breadcrumb"><b>{{ $t('text268') }}</b><span>/</span><b>{{ $t('walletTitle') }}</b><span>/</span><span>{{ $t('walletAdd') }}</span></div><div class="wallet-notice"><b>{{ $t('walletNoticeTitle') }}</b><small>{{ $t('walletNotice') }}</small></div><div class="wallet-steps"><div :class="{active:step===1}"><i>1</i><b>{{ step===1 ? $t('walletStepRunning') : $t('walletStepPrefix') + '1' }}</b><small>{{ $t('walletStep1') }}</small></div><em></em><div :class="{active:step===2}"><i>2</i><b>{{ step===2 ? $t('walletStepRunning') : $t('walletStepPrefix') + '2' }}</b><small>{{ $t('walletStep2') }}</small></div><em></em><div><i>3</i><b>{{ $t('walletStepPrefix') + '3' }}</b><small>{{ $t('walletStep3') }}</small></div></div><template v-if="step===1"><h3>{{ $t('walletChooseCoin') }}</h3><el-select v-model="coin" class="wallet-select"><el-option label="ETH" value="ETH"/><el-option label="BTC" value="BTC"/><el-option label="USDT" value="USDT"/></el-select><h3>{{ $t('walletInputAddress') }}</h3><el-input v-model="address" class="wallet-line" :placeholder="$t('walletAddressPlaceholder')"/><div class="wallet-help"><p>{{ $t('walletHelp1') }}</p><p>• {{ $t('walletHelp2') }}</p><p>• {{ $t('walletHelp3') }}</p></div><h3>{{ $t('walletRemark') }}</h3><el-input v-model="remark" class="wallet-line" :placeholder="$t('walletRemarkPlaceholder')"/><label class="wallet-check"><el-checkbox v-model="confirmed"/>{{ $t('walletConfirm') }}</label><div class="wallet-actions"><el-button @click="back">{{ $t('text183') }}</el-button><el-button type="primary" :disabled="!canContinue" @click="next">{{ $t('walletNext') }}</el-button></div></template><template v-else><div class="wallet-verify"><div class="wallet-verify-address">{{ $t('walletVerifyAddress') }} {{ fullAddress }} <el-icon><CopyDocument/></el-icon></div><div class="wallet-expired">{{ $t('walletExpiry', { time: '23:59:52' }) }} ⓘ</div><dl><dt>{{ $t('text315') }}</dt><dd>{{ amount }} {{ coin }}</dd><dt>{{ $t('text345') }}</dt><dd>{{ coin }}</dd><dt>{{ $t('text285') }}</dt><dd>{{ network }}</dd><dt>{{ $t('walletToAddress') }}</dt><dd>{{ fullAddress }} <el-icon><CopyDocument/></el-icon></dd><dt>{{ $t('walletQr') }}</dt><dd><span class="wallet-qr"/></dd></dl><ul><li>{{ $t('walletVerifyNote1') }}</li><li>{{ $t('walletVerifyNote2') }}</li><li>{{ $t('walletVerifyNote3') }}</li><li>{{ $t('walletVerifyNote4') }}</li></ul></div><div class="wallet-verify-actions"><el-button @click="step=1"><el-icon><ArrowLeft/></el-icon>{{ $t('walletBackEdit') }}</el-button><el-button type="primary" @click="finish">{{ $t('walletFinish') }}</el-button></div></template><PasskeyGuard
      v-model="guardOpen"
      :fallback="true"
      @approved="commitNext"
      @need-bind="goBindPasskey"
      @fallback="fallbackOpen = true"
    />
    <VerifyDialog
      v-model="fallbackOpen"
      @verified="commitNext"
    /></section></template>
<style scoped>
.wallet-add{padding:10px 28px 40px;color:#303744}.wallet-breadcrumb{display:flex;gap:12px;align-items:center;margin-bottom:26px;font-size:14px}.wallet-breadcrumb span{color:#9aa3af}.wallet-notice{padding:18px 20px;border:1px solid #f2d27a;background:#fffbe9}.wallet-notice b{display:block;margin-bottom:4px}.wallet-notice small{color:#737b87}.wallet-steps{display:flex;align-items:flex-start;max-width:620px;margin:32px 0 44px}.wallet-steps>div{min-width:150px}.wallet-steps i{display:inline-flex;width:28px;height:28px;align-items:center;justify-content:center;border:1px solid #aeb6c2;border-radius:50%;font-style:normal;margin-right:8px}.wallet-steps .active i{background:#ffd328;border-color:#ffd328}.wallet-steps .active b{color:#d5a900}.wallet-steps small{display:block;margin:9px 0 0 38px;color:#a0a7b2}.wallet-steps em{width:120px;border-top:1px solid #dce1e8;margin-top:14px}.wallet-add h3{margin:22px 0 14px;font-size:16px}.wallet-select,.wallet-line,.wallet-help{width:70%}.wallet-select{height:48px}.wallet-help{margin:28px 0 38px;padding:15px 18px;border:1px solid #f2d27a;background:#fffbe9;color:#4f5865;font-size:14px}.wallet-help p{margin:7px 0}.wallet-check{display:flex;align-items:center;margin:28px 0}.wallet-actions{display:flex;gap:18px}.wallet-actions .el-button{width:118px;height:40px}.wallet-actions .el-button--primary{background:#f5ff18;border-color:#f5ff18;color:#111}.wallet-verify{padding:20px 26px;border:1px solid #e4e8ee}.wallet-verify-address{padding-bottom:20px;color:#e0ad00;border-bottom:1px solid #edf0f4}.wallet-expired{margin:16px 0;padding:12px 20px;background:#ffe3e8;color:#f04464}.wallet-verify dl{display:grid;grid-template-columns:120px 1fr;gap:22px 12px;margin:22px 66px}.wallet-verify dt{color:#7e8793}.wallet-verify dd{margin:0;font-weight:500}.wallet-verify ul{margin:20px 0 0;padding:18px 28px;background:#f5f7fa;color:#6c7582;line-height:2;list-style:none}.wallet-verify li::before{content:'•';color:#f5ff18;margin-right:10px}.wallet-qr{display:block;width:72px;height:72px;background:repeating-conic-gradient(#111 0 25%,#fff 0 50%) 0/12px 12px}.wallet-verify-actions{display:flex;gap:18px;margin-top:18px}.wallet-verify-actions .el-button{width:118px;height:40px;margin:0}.wallet-verify-actions .el-button--primary{background:#f5ff18;border-color:#f5ff18;color:#111}@media(max-width:800px){.wallet-select,.wallet-line,.wallet-help{width:100%}.wallet-steps{transform:scale(.8);transform-origin:left}.wallet-verify dl{margin:20px 0}}
</style>
