<script setup>
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import PasskeyGuard from './PasskeyGuard.vue'
import { i18n, tr } from './i18n'
import Footer from './Footer.vue'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { currentAccount } from './demoAccounts'
import { passkeys } from './passkeys'
import {
  ArrowDown,
  Grid,
  Wallet,
  Tickets,
  User,
  Lock,
  Briefcase,
  Connection,
} from '@element-plus/icons-vue'
import { go, routePath, routeSearch } from './route'
const bindPhone = new URLSearchParams(routeSearch()).get('bind') === 'phone'
const resetPage = routePath().includes('/reset-password')
const bindEmailPage = routePath().includes('/bind-email')
const phone = ref('')
const code = ref('')
const submitted = ref(false)
const sendCode = () => {
  if (phone.value) submitted.value = true
}
const confirmBind = () => {
  if (phone.value && code.value) withPasskey(() => go('/bge/hk/zh-CN/user/security'))
}
const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const passwordSubmitted = ref(false)
const idNumber = ref('')
const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
// Every operation on 账户安全 runs behind the passkey check: the action waits until a bound key
// verifies, and an account without one gets the binding prompt instead.
const actionGuardOpen = ref(false)
const pendingAction = ref(null)
function requirePasskey(action) {
  pendingAction.value = action
  actionGuardOpen.value = true
}
function runAction() {
  const action = pendingAction.value
  pendingAction.value = null
  action?.()
}
// 点入口先验证；验证过的两分钟内提交直接放行，直接打开子页面提交时同样会弹守卫。
const AUTH_KEY = 'bge-passkey-auth'
const AUTH_TTL = 2 * 60 * 1000
function authFresh() {
  try {
    const at = Number(sessionStorage.getItem(AUTH_KEY) || 0)
    return at > 0 && Date.now() - at < AUTH_TTL
  } catch {
    return false
  }
}
function markAuth() {
  try {
    sessionStorage.setItem(AUTH_KEY, String(Date.now()))
  } catch {}
}
function consumeAuth() {
  try {
    sessionStorage.removeItem(AUTH_KEY)
  } catch {}
}
function withPasskey(action) {
  if (authFresh()) {
    consumeAuth()
    return action()
  }
  requirePasskey(action)
}
function startAction(href) {
  requirePasskey(() => {
    markAuth()
    go(href)
  })
}
// Operations the demo has no target page for still go through the gate; the toast says why the
// page does not move on.
function startDemoAction() {
  requirePasskey(() => ElMessage.info(i18n.global.t('demoNotWired')))
}
function submitPassword() {
  passwordSubmitted.value = true
  if (!oldPassword.value || !newPassword.value || !confirmPassword.value) return
  if (newPassword.value !== confirmPassword.value)
    return ElMessage.warning(i18n.global.t('secPwdMismatch'))
  if (idNumber.value.trim().length < 4) return ElMessage.warning(i18n.global.t('pwdIdRequired'))
  withPasskey(() => {
    ElMessage.success(i18n.global.t('secPwdChanged'))
    go('/bge/hk/zh-CN/user/security')
  })
}
const email = ref('')
const emailCode = ref('')
const emailSubmitted = ref(false)
const emailCodeSent = ref(false)
const sendEmailCode = () => {
  if (email.value) emailCodeSent.value = true
}
const submitEmail = () =>
  withPasskey(() => {
    emailSubmitted.value = true
  })
// Devices, login history and the 2FA switches all come from the signed-in demo account.
const account = currentAccount

function goBindPasskey() {
  go('/bge/hk/zh-CN/passkey-pending')
}
</script>
<template>
  <div class="user-page account-security">
    <SiteHeader active="security" />
    <div
      v-if="bindPhone"
      class="user-layout"
    >
      <UserSidebar />
      <main class="phone-binding">
        <div class="binding-breadcrumb">
          <b>{{ $t('text010') }}</b
          ><span>/</span><span>{{ $t('secBindPhone') }}</span>
        </div>
        <form
          class="binding-form"
          @submit.prevent="confirmBind"
        >
          <label>{{ $t('secPhone') }}</label>
          <div
            class="phone-input"
            :class="{ invalid: !phone && submitted }"
          >
            <span>✤</span><b>+852</b
            ><input
              v-model="phone"
              type="tel"
              :placeholder="$t('secPhonePlaceholder')"
            />
          </div>
          <small v-if="!phone && submitted">{{ $t('secPhonePlaceholder') }}</small>
          <label><i>*</i>{{ $t('secCode') }}</label>
          <div
            class="phone-input"
            :class="{ invalid: !code && submitted }"
          >
            <input
              v-model="code"
              :placeholder="$t('secCodePlaceholder')"
            /><button
              type="button"
              @click="sendCode"
            >
              {{ $t('secGetCode') }}
            </button>
          </div>
          <small v-if="!code && submitted">{{ $t('secCodePlaceholder') }}</small>
          <button
            class="binding-submit"
            type="submit"
          >
            {{ $t('apiConfirm') }}
          </button>
        </form>
      </main>
    </div>
    <div
      v-else
      class="user-layout"
    >
      <UserSidebar />
      <main
        class="security-main"
        :class="{ 'security-subpage': resetPage || bindEmailPage }"
      >
        <section
          v-if="resetPage"
          class="reset-password-page"
        >
          <div class="reset-breadcrumb">
            <b>账户安全</b><span>/</span><span>{{ $t('secChangePwd') }}</span>
          </div>
          <div class="password-form">
            <div class="password-warning">
              ⓘ <span>{{ $t('secPwdWarning') }}</span>
            </div>
            <form @submit.prevent="submitPassword">
              <label
                ><i>*</i>{{ $t('secOldPwd') }}
                <div
                  class="password-input"
                  :class="{ invalid: passwordSubmitted && !oldPassword }"
                >
                  <input
                    v-model="oldPassword"
                    :type="showOldPassword ? 'text' : 'password'"
                    :placeholder="$t('secOldPwdPlaceholder')"
                  /><button
                    type="button"
                    @click="showOldPassword = !showOldPassword"
                  >
                    ◉
                  </button>
                </div>
                <small v-if="passwordSubmitted && !oldPassword">{{
                  $t('secOldPwdRequired')
                }}</small></label
              >
              <label
                >{{ $t('secNewPwd') }}
                <div class="password-input">
                  <input
                    v-model="newPassword"
                    :type="showNewPassword ? 'text' : 'password'"
                    :placeholder="$t('secNewPwdPlaceholder')"
                  /><button
                    type="button"
                    @click="showNewPassword = !showNewPassword"
                  >
                    ◉
                  </button>
                </div></label
              >
              <label
                >{{ $t('secConfirmPwd') }}
                <div class="password-input">
                  <input
                    v-model="confirmPassword"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    :placeholder="$t('secConfirmPwdPlaceholder')"
                  /><button
                    type="button"
                    @click="showConfirmPassword = !showConfirmPassword"
                  >
                    ◉
                  </button>
                </div></label
              >
              <label
                >{{ $t('pwdIdLabel') }}
                <div class="password-input">
                  <input
                    v-model="idNumber"
                    maxlength="4"
                    :placeholder="$t('pwdIdLabel')"
                  /></div
              ></label>
              <button
                class="password-submit"
                type="submit"
              >
                {{ $t('apiConfirm') }}
              </button>
            </form>
          </div>
        </section>
        <section
          v-else-if="bindEmailPage"
          class="reset-password-page email-page"
        >
          <div class="reset-breadcrumb">
            <b>账户安全</b><span>/</span><span>{{ $t('text028') }}</span>
          </div>
          <div class="password-form">
            <div class="password-warning">
              ⓘ <span>{{ $t('secEmailWarning') }}</span>
            </div>
            <form @submit.prevent="submitEmail">
              <label
                >{{ $t('secEmailAddress') }}
                <div
                  class="password-input"
                  :class="{ invalid: emailSubmitted && !email }"
                >
                  <input
                    v-model="email"
                    type="email"
                    :placeholder="$t('secEmailAddress')"
                  />
                </div>
                <small v-if="emailSubmitted && !email">{{ $t('secEmailRequired') }}</small></label
              >
              <label
                ><i>*</i>验证码
                <div
                  class="password-input"
                  :class="{ invalid: emailSubmitted && !emailCode }"
                >
                  <input
                    v-model="emailCode"
                    placeholder="请输入验证码"
                  /><button
                    type="button"
                    @click="sendEmailCode"
                  >
                    获取验证码
                  </button>
                </div>
                <small v-if="emailSubmitted && !emailCode">{{
                  $t('secCodePlaceholder')
                }}</small></label
              >
              <button
                class="password-submit"
                type="submit"
              >
                {{ $t('apiConfirm') }}
              </button>
            </form>
          </div>
        </section>
        <template v-else>
          <section class="security-setting">
            <div>
              <h3>{{ $t('text014') }}</h3>
              <p>{{ $t('text015') }}</p>
            </div>
            <a
              href="/bge/hk/zh-CN/user/security/reset-password"
              @click.prevent="startAction('/bge/hk/zh-CN/user/security/reset-password')"
              >{{ $t('text016') }}</a
            >
          </section>
          <section class="security-setting">
            <div>
              <h3>{{ $t('text017') }}</h3>
              <p>{{ $t('text018') }}</p>
            </div>
            <a
              class="demo-action"
              @click="startDemoAction"
              >{{ $t('text019') }}</a
            >
          </section>
          <section class="security-setting">
            <div>
              <h3>{{ $t('text020') }}</h3>
              <p>{{ $t('text021') }}</p>
            </div>
            <div>
              <a
                class="demo-action"
                @click="startDemoAction"
                >{{ $t('text022') }}</a
              ><a
                class="demo-action"
                @click="startDemoAction"
                >{{ $t('text023') }}</a
              ><a
                class="demo-action"
                @click="startDemoAction"
                >{{ $t('text024') }}</a
              >
            </div>
          </section>
          <section class="security-setting twofa">
            <h3>{{ $t('text025') }}</h3>
            <p>{{ $t('text026') }}</p>
            <div class="verify-grid">
              <a
                href="/bge/hk/zh-CN/user/security/bind-email"
                @click.prevent="startAction('/bge/hk/zh-CN/user/security/bind-email')"
              >
                {{ $t('text027')
                }}<small>{{ $t(account.verification.email ? 'text028' : 'text030') }}</small>
              </a>
              <a
                href="/bge/hk/zh-CN/user/security?bind=phone"
                @click.prevent="startAction('/bge/hk/zh-CN/user/security?bind=phone')"
              >
                {{ $t('text029')
                }}<small>{{ $t(account.verification.phone ? 'secChangePhone' : 'text030') }}</small>
              </a>
            </div>
          </section>
          <section class="security-setting">
            <div>
              <h3>{{ $t('passkeyTitle') }}</h3>
              <p>{{ $t('passkeyDesc') }}</p>
            </div>
            <a href="/bge/hk/zh-CN/user/security/passkey-manage">{{
              passkeys.length ? $t('passkeyManage') : $t('passkeyGoSetup')
            }}</a>
          </section>
          <section class="security-setting">
            <div>
              <h3>{{ $t('text033') }}</h3>
              <p>{{ $t('text034') }}</p>
            </div>
            <a
              class="demo-action"
              @click="startDemoAction"
              >{{ $t('text035') }}</a
            >
          </section>
          <section class="security-setting">
            <div>
              <h3>{{ $t('text036') }}</h3>
              <p>{{ $t('text037') }}</p>
            </div>
            <div
              class="checks demo-action"
              @click="startDemoAction"
            >
              {{ $t('text038') }}
            </div>
          </section>
          <section class="security-setting">
            <div>
              <h3>{{ $t('text039') }}</h3>
              <p>{{ $t('text040') }}</p>
            </div>
            <div
              class="demo-action"
              @click="startDemoAction"
            >
              {{ $t('text041') }}<b>◉ English</b>
            </div>
          </section>
          <section class="security-setting devices">
            <div>
              <h3>{{ $t('text042') }}</h3>
              <p>{{ $t('text043') }}</p>
            </div>
            <a
              class="demo-action"
              @click="startDemoAction"
              >{{ $t('text044') }}</a
            >
            <div
              v-for="device in account.security.devices"
              :key="device.time"
              class="device-row"
            >
              ● {{ device.browser }} {{ device.time }} {{ $t('secIpLabel') }}: {{ device.ip }}
              {{ tr(device.region) }}
            </div>
          </section>
          <section class="security-setting activity">
            <h3>{{ $t('text047') }}</h3>
            <p>{{ $t('text048') }}</p>
            <div class="activity-head">{{ $t('text049') }}</div>
            <div
              v-for="row in account.security.activity"
              :key="row.time"
              class="activity-row"
            >
              {{ row.time }} {{ tr(row.action) }} {{ row.browser }} {{ row.ip }}
              {{ tr(row.region) }}
            </div>
          </section>
        </template>
      </main>
    </div>
    <Footer />

    <!-- 账户安全 operations open through the passkey gate; no key sends the client to bind one. -->
    <PasskeyGuard
      v-model="actionGuardOpen"
      @approved="runAction"
      @need-bind="goBindPasskey"
    />
  </div>
</template>
<style scoped>
/* Rows whose destination is not part of the demo still read as operations and open the gate. */
.demo-action {
  cursor: pointer;
}
.demo-action:hover {
  color: #e5c133;
}
</style>
