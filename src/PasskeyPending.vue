<script setup>
// 待绑定通行密钥: a client without a passkey can sign in with OTP only to submit KYC (if not yet
// done) and to wait for the face-review temporary link. Every other operation stays blocked.
import { computed } from 'vue'
import SiteHeader from './SiteHeader.vue'
import Footer from './Footer.vue'
import { i18n } from './i18n'
import { accountId, kycVerified } from './session'
import { demoAccounts } from './demoAccounts'
import { activeLinkFor, pendingFor } from './passkeyLinks'
import { passkeysOf } from './passkeys'
import { go } from './route'

const t = i18n.global.t
const account = computed(() => demoAccounts.find((item) => item.id === accountId.value) ?? null)
const keys = computed(() => (accountId.value ? passkeysOf(accountId.value) : []))
const pending = computed(() => (accountId.value ? pendingFor(accountId.value) : null))
const activeLink = computed(() => (accountId.value ? activeLinkFor(accountId.value) : null))
const expiry = computed(() =>
  activeLink.value ? new Date(activeLink.value.expiresAt).toLocaleString('sv-SE').slice(0, 16) : '',
)
</script>
<template>
  <div class="user-page passkey-pending-page">
    <SiteHeader active="security" />
    <main class="passkey-pending-main">
      <section class="passkey-pending-card">
        <h1>{{ $t('pendingTitle') }}</h1>
        <p class="passkey-pending-caption">{{ $t('pendingCaption') }}</p>

        <ol class="passkey-pending-steps">
          <li>{{ $t('pendingStep1') }}</li>
          <li>{{ $t('pendingStep2') }}</li>
          <li>{{ $t('pendingStep3') }}</li>
          <li>{{ $t('pendingStep4') }}</li>
          <li>{{ $t('pendingStep5') }}</li>
        </ol>

        <div class="passkey-pending-status">
          <template v-if="!kycVerified">
            <p>{{ $t('pendingStep1') }}</p>
            <button
              type="button"
              class="passkey-pending-button"
              @click="go('/bge/hk/zh-CN/user/kyc')"
            >
              {{ $t('pendingKycGo') }}
            </button>
          </template>
          <template v-else>
            <p class="passkey-pending-done">{{ $t('pendingKycDone') }}</p>
            <template v-if="pending">
              <p class="passkey-pending-wait">{{ $t('pendingStatusPending') }}</p>
            </template>
            <template v-else-if="activeLink">
              <p class="passkey-pending-wait">{{ $t('pendingLinkActive') }}</p>
              <p class="passkey-pending-expiry">
                {{ $t('linkExpiry', { time: expiry }) }}
              </p>
              <button
                type="button"
                class="passkey-pending-button"
                @click="go('/bge/hk/zh-CN/passkey-activate?token=' + activeLink.token)"
              >
                {{ $t('pendingLinkOpen') }}
              </button>
            </template>
            <template v-else>
              <p class="passkey-pending-wait">{{ $t('pendingStep2') }}</p>
              <p class="passkey-pending-wait">{{ $t('pendingStep3') }}</p>
            </template>
          </template>
        </div>

        <p class="passkey-pending-contact">{{ $t('pendingContact') }}</p>
        <div class="passkey-pending-links">
          <a
            href="/bge/hk/zh-CN/demo/mis-passkey"
            class="passkey-pending-link"
            >{{ $t('pendingDemoMis') }}</a
          >
          <template v-if="keys.length">
            <button
              type="button"
              class="passkey-pending-button"
              @click="go('/bge/hk/zh-CN/user/dashboard')"
            >
              {{ $t('passkeySetupDone') }}
            </button>
          </template>
        </div>
      </section>
    </main>
    <Footer />
  </div>
</template>
<style scoped>
.passkey-pending-page {
  background: #f5f5f5;
}
.passkey-pending-main {
  display: flex;
  justify-content: center;
  padding: 56px 24px 96px;
}
.passkey-pending-card {
  width: 640px;
  max-width: 100%;
  padding: 40px 44px 36px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 1px 4px rgb(35 45 60 / 8%);
}
.passkey-pending-card h1 {
  margin: 0 0 12px;
  color: #171d27;
  font-size: 24px;
  font-weight: 500;
}
.passkey-pending-caption {
  margin: 0 0 20px;
  color: #697585;
  font-size: 14px;
  line-height: 1.7;
}
.passkey-pending-steps {
  margin: 0 0 22px;
  padding: 16px 20px 16px 38px;
  border: 1px solid #f2d27a;
  border-radius: 6px;
  background: #fffbe9;
  color: #7a5b00;
  font-size: 13px;
  line-height: 1.9;
}
.passkey-pending-status p {
  margin: 0 0 10px;
  color: #303744;
  font-size: 14px;
  line-height: 1.7;
}
.passkey-pending-done {
  color: #2f9e5c !important;
}
.passkey-pending-wait {
  color: #b98c00 !important;
}
.passkey-pending-expiry {
  color: #9aa3af !important;
  font-size: 12px !important;
}
.passkey-pending-button {
  height: 40px;
  padding: 0 22px;
  margin: 6px 0 16px;
  border: 0;
  border-radius: 4px;
  background: #f5ff18;
  color: #111;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.passkey-pending-contact {
  margin: 18px 0 8px;
  color: #9aa3af;
  font-size: 12px;
}
.passkey-pending-links {
  display: flex;
  align-items: center;
  gap: 18px;
}
.passkey-pending-link {
  color: #d9a600;
  font-size: 13px;
}
</style>
