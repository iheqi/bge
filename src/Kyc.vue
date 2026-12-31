<script setup>
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import { tr } from './i18n'
import { computed, ref } from 'vue'
import { kycPending, kycType, kycVerified } from './session'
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
const showInvestorInfo = ref(false)
const doneTitle = computed(() =>
  kycType.value === 'corporation'
    ? 'kycCorpTitle'
    : kycType.value === 'institution'
      ? 'kycInstTitle'
      : 'personTitle',
)
const doneMessage = computed(() =>
  kycType.value === 'corporation'
    ? 'kycCorpDone'
    : kycType.value === 'institution'
      ? 'kycInstDone'
      : 'kycPersonDone',
)
</script>
<template>
  <div class="user-page kyc-page">
    <SiteHeader active="kyc" />
    <div class="user-layout">
      <UserSidebar />
      <main class="kyc-main">
        <section class="kyc-box">
          <template v-if="kycVerified">
            <h2>{{ $t(doneTitle) }}</h2>
            <div class="kyc-done">
              <svg
                viewBox="0 0 220 130"
                aria-hidden="true"
              >
                <ellipse
                  cx="112"
                  cy="124"
                  rx="70"
                  ry="6"
                  fill="#eef2f7"
                />
                <rect
                  x="82"
                  y="12"
                  width="96"
                  height="96"
                  rx="6"
                  fill="#fbfcfe"
                  stroke="#dde4ec"
                  stroke-width="2"
                />
                <path
                  d="M98 38h64M98 52h64M98 66h44"
                  stroke="#e6ebf2"
                  stroke-width="4"
                  stroke-linecap="round"
                />
                <circle
                  cx="170"
                  cy="94"
                  r="16"
                  fill="#2fac6a"
                />
                <path
                  d="m163 94 5 5.5 10-11"
                  fill="none"
                  stroke="#fff"
                  stroke-width="3.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle
                  cx="50"
                  cy="54"
                  r="13"
                  fill="#f0a02a"
                />
                <path
                  d="M28 124c0-26 10-40 22-40s22 14 22 40z"
                  fill="#f0a02a"
                />
                <path
                  d="M70 88l26-16"
                  stroke="#f0a02a"
                  stroke-width="10"
                  stroke-linecap="round"
                />
                <rect
                  x="88"
                  y="60"
                  width="18"
                  height="12"
                  rx="2"
                  transform="rotate(-32 88 60)"
                  fill="#2fac6a"
                />
              </svg>
              <p>{{ $t(doneMessage) }}</p>
            </div>
          </template>
          <template v-else-if="kycPending">
            <h2>{{ $t('kycPendingTitle') }}</h2>
            <div class="kyc-done">
              <svg
                viewBox="0 0 220 130"
                aria-hidden="true"
              >
                <ellipse
                  cx="112"
                  cy="124"
                  rx="70"
                  ry="6"
                  fill="#eef2f7"
                />
                <rect
                  x="82"
                  y="12"
                  width="96"
                  height="96"
                  rx="6"
                  fill="#fbfcfe"
                  stroke="#dde4ec"
                  stroke-width="2"
                />
                <path
                  d="M98 38h64M98 52h64M98 66h44"
                  stroke="#e6ebf2"
                  stroke-width="4"
                  stroke-linecap="round"
                />
                <circle
                  cx="170"
                  cy="94"
                  r="16"
                  fill="#f0a02a"
                />
                <path
                  d="M170 86v9l6 3.5"
                  fill="none"
                  stroke="#fff"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle
                  cx="50"
                  cy="54"
                  r="13"
                  fill="#f0a02a"
                />
                <path
                  d="M28 124c0-26 10-40 22-40s22 14 22 40z"
                  fill="#f0a02a"
                />
                <path
                  d="M70 88l26-16"
                  stroke="#f0a02a"
                  stroke-width="10"
                  stroke-linecap="round"
                />
              </svg>
              <p>{{ $t('kycPendingMessage') }}</p>
              <small class="kyc-pending-time"
                >{{ $t('kycPendingTime') }}：{{ $t('kycPendingDate') }}</small
              >
            </div>
            <div class="kyc-pending-files">
              <h3>{{ $t('kycPendingFiles') }}</h3>
              <ul>
                <li>
                  <span>{{ $t('personDocId') }}</span
                  ><em>{{ $t('kycFileUploaded') }}</em>
                </li>
                <li>
                  <span>{{ $t('personDocAddress') }}</span
                  ><em>{{ $t('kycFileUploaded') }}</em>
                </li>
                <li>
                  <span>{{ $t('personDocAssets') }}</span
                  ><em>{{ $t('kycFileUploaded') }}</em>
                </li>
                <li>
                  <span>{{ $t('personDocExperience') }}</span
                  ><em>{{ $t('kycFileUploaded') }}</em>
                </li>
              </ul>
            </div>
          </template>
          <template v-else>
            <h2>{{ $t('text009') }}</h2>
            <p class="kyc-desc">{{ $t('text130') }}</p>
            <div class="investor-tab">{{ $t('text131') }}</div>
            <button
              class="kyc-rule"
              type="button"
              @click="showInvestorInfo = true"
            >
              {{ $t('text132') }}
            </button>
            <div class="kyc-options">
              <article>
                <div class="kyc-icon">▤</div>
                <p>{{ $t('text133') }}</p>
                <a
                  class="kyc-option-link"
                  href="/bge/hk/zh-CN/user/kyc/person/prepare"
                  >{{ $t('text134') }}</a
                >
              </article>
              <article>
                <div class="kyc-icon">▣</div>
                <p>{{ $t('text135') }}</p>
                <a
                  class="kyc-option-link"
                  href="/bge/hk/zh-CN/user/kyc/corp/prepare"
                  >{{ $t('text136') }}</a
                >
              </article>
              <article>
                <div class="kyc-icon">▥</div>
                <p>{{ $t('text137') }}</p>
                <a
                  class="kyc-option-link"
                  href="/bge/hk/zh-CN/user/kyc/institution/prepare"
                  >{{ $t('text138') }}</a
                >
              </article>
            </div>
            <div class="notice">
              <b>{{ $t('text139') }}</b>
              <ol>
                <li>{{ $t('text140') }}</li>
                <li>{{ $t('text141') }}</li>
                <li>{{ $t('text142') }}</li>
              </ol>
            </div>
          </template>
        </section>
      </main>
    </div>
    <div
      v-if="showInvestorInfo"
      class="investor-modal-mask"
      @click.self="showInvestorInfo = false"
    >
      <section
        class="investor-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="investor-title"
      >
        <button
          class="investor-modal-close"
          type="button"
          :aria-label="$t('kycClose')"
          @click="showInvestorInfo = false"
        >
          ×
        </button>
        <h2 id="investor-title">{{ $t('proInvestorTitle') }}</h2>
        <div class="investor-modal-content">
          <p>{{ $t('proInvestorP1') }}</p>
          <p>{{ $t('proInvestorP2') }}</p>
          <p>{{ $t('proInvestorP3') }}</p>
          <p>{{ $t('proInvestorP4') }}</p>
        </div>
        <button
          class="investor-modal-confirm"
          type="button"
          @click="showInvestorInfo = false"
        >
          {{ $t('kycGotIt') }}
        </button>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* Aligned to customer-web pages/user/kyc/index.vue + assets/scss/kyc/index.scss. */
.kyc-box {
  min-height: 750px;
  padding: 26px 24px 150px;
  border-radius: 10px;
  background: #fff;
}
.kyc-box h2 {
  width: max-content;
  margin: 0;
  padding-bottom: 0;
  border-bottom: 4px solid #ffd633;
  color: #1f1f1f;
  font-size: 20px;
  font-weight: 500;
  line-height: 30px;
}
.kyc-desc {
  margin: 8px 0 0;
  color: #9fa9bd;
  font-size: 14px;
  line-height: 20px;
}
/* 一般投资者 band: 24px high #dfb200 label with the repo's arrow cut. */
.investor-tab {
  position: relative;
  display: inline-block;
  width: auto;
  height: 24px;
  margin-top: 40px;
  padding: 0 50px;
  background: #dfb200;
  color: #fff;
  font-size: 16px;
  font-weight: 400;
  line-height: 24px;
  clip-path: none;
}
.investor-tab::after {
  position: absolute;
  right: -24px;
  bottom: 0;
  width: 0;
  height: 0;
  border-top: 24px solid transparent;
  border-bottom: 24px solid #dfb200;
  border-right: 24px solid transparent;
  border-left: 24px solid transparent;
  content: '';
}
/* 专业投资者介绍 link: repo's #9fa9bd 14px/500 sub-title. */
.kyc-rule {
  display: block;
  margin-top: 24px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #9fa9bd;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
}
.kyc-options {
  gap: 40px;
  margin-top: 72px;
  padding: 0 80px;
  text-align: center;
}
.kyc-options p {
  margin: 8px 0 48px;
  color: #6d7585;
  font-size: 12px;
  line-height: 18px;
}
.kyc-options button,
.kyc-options .kyc-option-link {
  width: 245px;
  height: 50px;
  border: 1px solid #ffff38;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
}
.kyc-options .kyc-option-link:hover {
  border-color: #ebeb34;
  background: #ebeb34;
}
/* Repo warning box (xc-kyc-warning): #fffbe6 / #ffe58f / 2px radius / 12px text. */
.notice {
  margin-top: 40px;
  padding: 16px;
  border: 1px solid #ffe58f;
  border-radius: 2px;
  background: #fffbe6;
  color: #606266;
  font-size: 12px;
  line-height: 18px;
}
.notice b {
  color: #606266;
  font-weight: 500;
  line-height: 24px;
}
.kyc-done {
  padding: 114px 0 200px;
}
.kyc-done p {
  margin-top: 24px;
  color: #1f1f1f;
  font-size: 20px;
}
.kyc-pending-time {
  color: #9fa9bd;
  font-size: 12px;
}
.kyc-pending-files {
  border-radius: 8px;
  background: #f8f9fb;
}
.kyc-pending-files h3 {
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
}
.kyc-pending-files li {
  border-bottom: 1px solid #ebeef5;
  color: #10151f;
}
.kyc-pending-files em {
  color: #009166;
}
/* 专业投资者简介 dialog follows the repo's 496px el-dialog. */
.investor-modal {
  border-radius: 4px;
  box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
}
.investor-modal h2 {
  margin: 0 0 24px;
  color: #10151f;
  font-size: 20px;
  font-weight: 500;
  line-height: 30px;
}
.investor-modal-close {
  top: 12px;
  right: 16px;
  color: #909399;
  font-size: 24px;
  font-weight: 400;
}
.investor-modal-content {
  color: #6d7585;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
}
.investor-modal-content p {
  margin: 0 0 16px;
}
.investor-modal-confirm {
  right: 32px;
  bottom: 32px;
  left: 32px;
  height: 40px;
  border: 1px solid #ffff38;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
}
.investor-modal-confirm:hover {
  border-color: #ebeb34;
  background: #ebeb34;
}
</style>
