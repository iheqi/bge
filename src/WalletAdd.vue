<script setup>
import { computed, ref } from 'vue'
import { ArrowLeft, CopyDocument, Calendar } from '@element-plus/icons-vue'
import { currentAccount, readAccountState, writeAccountState } from './demoAccounts'
import { go } from './route'
import PasskeyGuard from './PasskeyGuard.vue'
const step = ref(1), coin = ref('ETH'), network = ref('eth-'), address = ref(''), remark = ref(''), confirmed = ref(false)
const amount = '8.76001', fullAddress = computed(() => address.value || '0xbfc541edbc1e0ecaffa71f6371f63998cc64f1f4c')
const canContinue = computed(() => address.value && confirmed.value)
// 绑定钱包地址 goes through the passkey check before the address is stored.
const guardOpen = ref(false)
function goBindPasskey() {
  go('/bge/hk/zh-CN/passkey-pending')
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
      @approved="commitNext"
      @need-bind="goBindPasskey"
    /></section></template>
<style scoped>
.wallet-add {
  padding: 16px 0 80px;
  color: #10151f;
}
.wallet-breadcrumb {
  display: flex;
  gap: 12px;
  align-items: center;
  height: 22px;
  line-height: 22px;
  margin: 15px 0 30px;
  color: #6d7585;
  font-size: 14px;
}
.wallet-breadcrumb b {
  color: #10151f;
  font-weight: 400;
}
.wallet-notice {
  padding: 16px 20px;
  border: 1px solid #f2d27a;
  border-radius: 4px;
  background: #fffbe9;
}
.wallet-notice b {
  display: block;
  margin-bottom: 4px;
  color: #10151f;
  font-size: 16px;
  font-weight: 600;
}
.wallet-notice small {
  color: #6d7585;
  font-size: 14px;
  line-height: 22px;
}
.wallet-steps {
  display: flex;
  align-items: flex-start;
  max-width: 620px;
  margin: 32px 0 44px;
}
.wallet-steps > div {
  min-width: 150px;
}
.wallet-steps i {
  display: inline-flex;
  width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
  border: 1px solid #909399;
  border-radius: 50%;
  color: #909399;
  font-style: normal;
  margin-right: 8px;
  vertical-align: top;
}
.wallet-steps b {
  color: #10151f;
  font-weight: 500;
}
.wallet-steps .active i {
  background: #ffd633;
  border-color: #ffd633;
  color: #10151f;
}
.wallet-steps .active b,
.wallet-steps .active small {
  color: #dfb200;
}
.wallet-steps small {
  display: block;
  margin: 9px 0 0 38px;
  color: #909399;
  font-size: 12px;
}
.wallet-steps em {
  width: 120px;
  border-top: 1px solid rgba(0, 0, 0, 0.15);
  margin-top: 14px;
}
.wallet-add h3 {
  margin: 32px 0 8px;
  color: #10151f;
  font-size: 18px;
  font-weight: 500;
  line-height: 25px;
}
.wallet-select,
.wallet-line,
.wallet-help {
  width: 570px;
  max-width: 100%;
}
.wallet-select {
  height: 48px;
}
.wallet-select :deep(.el-select__wrapper) {
  min-height: 48px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}
.wallet-line :deep(.el-input__wrapper) {
  min-height: 48px;
  padding: 0;
  border-radius: 0;
  box-shadow: none;
  border-bottom: 1px solid #ebeef5;
}
.wallet-line :deep(.el-input__wrapper:hover) {
  box-shadow: none;
  border-bottom-color: #c0c4cc;
}
.wallet-line :deep(.el-input__wrapper.is-focus) {
  box-shadow: none;
  border-bottom-color: #ffd633;
}
.wallet-line :deep(.el-input__inner) {
  color: #606266;
  font-size: 14px;
}
.wallet-line :deep(.el-input__inner::placeholder) {
  color: #c0c4cc;
}
.wallet-help {
  margin: 28px 0 38px;
  padding: 16px;
  border: 1px solid #f2d27a;
  border-radius: 4px;
  background: #fffbe9;
  color: #6d7585;
  font-size: 14px;
  line-height: 22px;
}
.wallet-help p {
  margin: 7px 0;
}
.wallet-check {
  display: flex;
  align-items: center;
  margin: 24px 0;
  color: #10151f;
}
.wallet-add :deep(.el-checkbox__input.is-checked .el-checkbox__inner),
.wallet-add :deep(.el-radio__input.is-checked .el-radio__inner) {
  border-color: #ffd633;
  background: #ffd633;
}
.wallet-add :deep(.el-checkbox__input.is-checked .el-checkbox__inner::after) {
  border-color: #10151f;
}
.wallet-actions {
  display: flex;
  gap: 16px;
}
.wallet-actions .el-button {
  width: 118px;
  height: 40px;
  margin: 0;
  border-radius: 8px;
}
.wallet-actions .el-button--primary,
.wallet-verify-actions .el-button--primary {
  border-color: #ffff38;
  background: #ffff38;
  color: #10151f;
  font-weight: 500;
}
.wallet-actions .el-button--primary:hover,
.wallet-verify-actions .el-button--primary:hover {
  border-color: #ebeb34;
  background: #ebeb34;
}
.wallet-verify {
  padding: 16px 24px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}
.wallet-verify-address {
  padding-bottom: 16px;
  color: #dfb200;
  border-bottom: 1px solid #ebeef5;
  font-weight: 500;
}
.wallet-expired {
  display: inline-block;
  margin: 16px 0;
  padding: 3px 8px;
  border-radius: 4px;
  background: rgba(246, 70, 105, 0.16);
  color: #eb5074;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
}
.wallet-verify dl {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 20px 12px;
  margin: 20px 0;
}
.wallet-verify dt {
  color: #9fa9bd;
}
.wallet-verify dd {
  margin: 0;
  color: #10151f;
  font-weight: 500;
}
.wallet-verify ul {
  margin: 20px 0 0;
  padding: 16px;
  border-radius: 4px;
  background: #f5f7fa;
  color: #6d7585;
  font-size: 12px;
  line-height: 24px;
  list-style: none;
}
.wallet-verify li::before {
  content: '•';
  color: #ffff38;
  margin-right: 8px;
}
.wallet-qr {
  display: block;
  width: 70px;
  height: 70px;
  background: repeating-conic-gradient(#111 0 25%, #fff 0 50%) 0/12px 12px;
}
.wallet-verify-actions {
  display: flex;
  gap: 16px;
  margin-top: 24px;
}
.wallet-verify-actions .el-button {
  width: 118px;
  height: 40px;
  margin: 0;
  border-radius: 8px;
}
@media (max-width: 800px) {
  .wallet-select,
  .wallet-line,
  .wallet-help {
    width: 100%;
  }
  .wallet-steps {
    transform: scale(0.8);
    transform-origin: left;
  }
  .wallet-verify dl {
    margin: 20px 0;
  }
}
</style>
