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
/* Repo reset-password layout: $background-gray page, 496px card, 10vh top gap, 32px 60px padding. */
.forgot-page {
  min-width: 1280px;
  background: #f7f7f7;
}
.forgot-main {
  display: flex;
  justify-content: center;
  padding: 0 24px 120px;
}
.forgot-card {
  width: 496px;
  max-width: 100%;
  margin: 10vh auto 0;
  padding: 32px 60px;
  border-radius: 4px;
  background: #fff;
}
.forgot-card h1 {
  height: 40px;
  margin: 0;
  color: #10151f;
  font-size: 22px;
  font-weight: 500;
  line-height: 40px;
  text-align: center;
}
.forgot-hint {
  margin: 8px 0 0;
  color: #6d7585;
  font-size: 13px;
  line-height: 1.7;
  text-align: center;
}
.forgot-reset-hint {
  margin: 8px 0 0;
  color: #dfb200;
  font-size: 12px;
  line-height: 1.7;
  text-align: center;
}
.forgot-reset-body {
  margin: 0 0 18px;
  color: #606266;
  font-size: 14px;
  line-height: 20px;
}
.forgot-field {
  display: block;
  margin: 24px 0 0;
}
.forgot-field + .forgot-field {
  margin-top: 22px;
}
.forgot-field span {
  display: block;
  margin-bottom: 8px;
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
}
.forgot-field :deep(.el-input__wrapper) {
  height: 48px;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}
.forgot-field :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #c0c4cc inset;
}
.forgot-field :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #ffd633 inset;
}
.forgot-field :deep(.el-input__inner) {
  color: #606266;
  font-size: 14px;
  line-height: 48px;
}
.forgot-field :deep(.el-input__inner::placeholder) {
  color: #c0c4cc;
}
.forgot-field :deep(.el-input__suffix) {
  color: #c0c4cc;
}
.forgot-field :deep(.el-input__password) {
  color: #c0c4cc;
}
.forgot-submit {
  width: 100%;
  height: 40px;
  margin-top: 40px;
  padding: 12px 20px;
  border: 0;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
}
.forgot-submit:hover {
  background: #ebeb34;
}
.forgot-reset-body + .forgot-submit {
  margin-top: 0;
}
.forgot-done + .forgot-submit {
  margin-top: 16px;
}
.forgot-back {
  display: block;
  margin: 16px auto 0;
  padding: 0;
  border: 0;
  background: none;
  color: #dfb200;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.forgot-back:hover {
  color: #e5c133;
}
.forgot-done {
  margin: 24px 0 0;
  color: #009166;
  font-size: 14px;
  line-height: 20px;
  text-align: center;
}
</style>
