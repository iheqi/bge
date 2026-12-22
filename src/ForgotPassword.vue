<script setup>
// 忘记密码: a bound client proves it with a passkey; a client without one, or one whose passkey
// cannot be used, falls back to the existing verification codes. The demo then opens the reset form.
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import SiteHeader from './SiteHeader.vue'
import Footer from './Footer.vue'
import PasskeyGuard from './PasskeyGuard.vue'
import VerifyDialog from './VerifyDialog.vue'
import { i18n } from './i18n'
import { demoAccounts } from './demoAccounts'
import { passkeysOf } from './passkeys'
import { go } from './route'

const t = i18n.global.t
const account = ref('')
const stage = ref('account') // account → reset → done
const pendingKeys = ref([])
const passkeyOpen = ref(false)
const fallbackOpen = ref(false)
const resetOpen = ref(false)
const newPassword = ref('')
const confirmPassword = ref('')

function next() {
  const id = account.value.trim()
  const profile = demoAccounts.find((item) => item.id === id)
  if (!profile || !profile.kyc) return ElMessage.warning(t('forgotUnknown'))
  const keys = passkeysOf(id)
  if (keys.length) {
    pendingKeys.value = keys
    passkeyOpen.value = true
  } else {
    fallbackOpen.value = true
  }
}
function verified() {
  stage.value = 'reset'
}
function reset() {
  if (!newPassword.value || newPassword.value !== confirmPassword.value)
    return ElMessage.warning(t('secPwdMismatch'))
  stage.value = 'done'
  ElMessage.success(t('forgotDone'))
}
function toLogin() {
  go('/bge/hk/zh-CN/login')
}
</script>
<template>
  <div class="user-page forgot-page">
    <SiteHeader
      active=""
      guest
    />
    <main class="forgot-main">
      <section class="forgot-card">
        <h1>{{ $t('forgotTitle') }}</h1>
        <p class="forgot-hint">{{ $t('forgotPasskeyHint') }}</p>
        <p class="forgot-reset-hint">{{ $t('forgotReset') }}</p>

        <template v-if="stage === 'account'">
          <label class="forgot-field">
            <span>{{ $t('forgotAccountLabel') }}</span>
            <el-input
              v-model="account"
              :placeholder="$t('forgotAccountPlaceholder')"
            />
          </label>
          <button
            type="button"
            class="forgot-submit"
            @click="next"
          >
            {{ $t('forgotContinue') }}
          </button>
        </template>

        <template v-else-if="stage === 'reset'">
          <label class="forgot-field">
            <span>{{ $t('forgotNewLabel') }}</span>
            <el-input
              v-model="newPassword"
              type="password"
              show-password
            />
          </label>
          <label class="forgot-field">
            <span>{{ $t('forgotConfirmLabel') }}</span>
            <el-input
              v-model="confirmPassword"
              type="password"
              show-password
            />
          </label>
          <button
            type="button"
            class="forgot-submit"
            @click="reset"
          >
            {{ $t('forgotSubmit') }}
          </button>
        </template>

        <template v-else>
          <p class="forgot-done">{{ $t('forgotDone') }}</p>
          <button
            type="button"
            class="forgot-submit"
            @click="toLogin"
          >
            {{ $t('forgotBackLogin') }}
          </button>
        </template>

        <button
          v-if="stage !== 'done'"
          type="button"
          class="forgot-back"
          @click="toLogin"
        >
          {{ $t('forgotBackLogin') }}
        </button>
      </section>
    </main>
    <Footer />

    <PasskeyGuard
      v-model="passkeyOpen"
      :keys="pendingKeys"
      @approved="verified"
      @need-bind="resetOpen = true"
    />
    <VerifyDialog
      v-model="fallbackOpen"
      @verified="verified"
    />
    <el-dialog
      v-model="resetOpen"
      :title="$t('resetPromptTitle')"
      width="440px"
      align-center
    >
      <p class="forgot-reset-body">{{ $t('resetPromptBody') }}</p>
      <button
        type="button"
        class="forgot-submit"
        @click="resetOpen = false"
      >
        {{ $t('resetPromptGot') }}
      </button>
    </el-dialog>
  </div>
</template>
<style scoped>
.forgot-page {
  background: #f5f5f5;
}
.forgot-main {
  display: flex;
  justify-content: center;
  padding: 80px 24px 120px;
}
.forgot-card {
  width: 478px;
  max-width: 100%;
  padding: 44px 48px 40px;
  background: #fff;
  box-shadow: 0 1px 4px rgb(35 45 60 / 6%);
}
.forgot-card h1 {
  margin: 0 0 12px;
  color: #171d27;
  font-size: 24px;
  font-weight: 500;
  text-align: center;
}
.forgot-hint {
  margin: 0 0 28px;
  color: #9aa2ad;
  font-size: 13px;
  line-height: 1.7;
  text-align: center;
}
.forgot-reset-hint {
  margin: 0 0 18px;
  color: #b98c00;
  font-size: 12px;
  line-height: 1.7;
  text-align: center;
}
.forgot-reset-body {
  margin: 0 0 8px;
  color: #697585;
  font-size: 14px;
  line-height: 1.8;
}
.forgot-field {
  display: block;
  margin-bottom: 20px;
}
.forgot-field span {
  display: block;
  margin-bottom: 8px;
  color: #303744;
  font-size: 14px;
}
.forgot-submit {
  width: 100%;
  height: 46px;
  margin-top: 8px;
  border: 0;
  border-radius: 4px;
  background: #f5ff18;
  color: #111;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.forgot-submit:hover {
  background: #e8f000;
}
.forgot-back {
  display: block;
  margin: 18px auto 0;
  padding: 0;
  border: 0;
  background: none;
  color: #d9a600;
  font-size: 13px;
  cursor: pointer;
}
.forgot-done {
  margin: 6px 0 8px;
  color: #2f9e5c;
  font-size: 14px;
  text-align: center;
}
</style>
