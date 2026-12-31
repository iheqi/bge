<script setup>
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import { ElMessage } from 'element-plus'
import { i18n } from './i18n'
import { ref } from 'vue'

const mode = ref('remote')
const remoteDocs = [
  'personDocId',
  'personDocAddress',
  'personDocProfessional',
  'personDocAssets',
  'personDocExperience',
  'personDocEmployer',
]
const remoteMethods = [
  'personMethodTransfer',
  'personMethodCheque',
  'personMethodWitness',
]
const onsiteDocs = [
  { title: 'personDocId' },
  { title: 'personDocAddressShort' },
  {
    title: 'personDocProfessional',
    note: ['personNoteProvide', 'personNote8m', 'personNoteAuditor', 'personNoteCustodian'],
  },
  {
    title: 'personDocAssetsShort',
    note: ['personNoteProvide', 'personNoteAny', 'personNoteAuditor', 'personNoteCustodianDecl', 'personNoteAttention', 'personNoteBasis'],
  },
  {
    title: 'personDocExpChoose',
    note: ['personExpTrades', 'personExpCourse', 'personExpWork', 'personExpTraining'],
  },
  { title: 'personDocEmployer' },
]

function next() {
  ElMessage.info(i18n.global.t('personNextDemo'))
}
</script>

<template>
  <div class="user-page">
    <SiteHeader active="kyc" />
    <div class="user-layout">
      <UserSidebar />
      <main class="person-main">
        <section class="person-box">
          <h1 class="person-title">{{ $t('personTitle') }}</h1>

          <div class="person-hero">
            <div class="person-hero-text">
              <b>{{ $t('personProfile') }}</b>
              <span>{{ $t('personProfileDesc') }}</span>
            </div>
            <svg
              class="person-hero-art"
              viewBox="0 0 460 240"
              aria-hidden="true"
            >
              <rect
                x="150"
                y="24"
                width="200"
                height="150"
                rx="6"
                fill="#fffdf8"
                stroke="#efe3cd"
                stroke-width="2"
              />
              <rect
                x="186"
                y="52"
                width="20"
                height="60"
                rx="3"
                fill="#e8b93f"
              />
              <rect
                x="216"
                y="74"
                width="20"
                height="38"
                rx="3"
                fill="#f2cf6a"
              />
              <rect
                x="246"
                y="40"
                width="20"
                height="72"
                rx="3"
                fill="#e8b93f"
              />
              <polyline
                points="286,96 306,74 322,84"
                fill="none"
                stroke="#d9a600"
                stroke-width="3"
                stroke-linecap="round"
              />
              <circle
                cx="322"
                cy="84"
                r="4"
                fill="#d9a600"
              />
              <circle
                cx="414"
                cy="42"
                r="22"
                fill="none"
                stroke="#eadfca"
                stroke-width="4"
              />
              <path
                d="M414 30v14l10 6"
                stroke="#d9a600"
                stroke-width="3"
                fill="none"
                stroke-linecap="round"
              />
              <circle
                cx="112"
                cy="70"
                r="15"
                fill="#2c3a52"
              />
              <path
                d="M88 190c0-42 12-64 26-64s26 22 26 64z"
                fill="#2c3a52"
              />
              <path
                d="M136 118l52-22"
                stroke="#2c3a52"
                stroke-width="11"
                stroke-linecap="round"
              />
              <rect
                x="178"
                y="82"
                width="26"
                height="10"
                rx="3"
                transform="rotate(-22 178 82)"
                fill="#e8b93f"
              />
              <path
                d="M60 190h96"
                stroke="#e6dbc6"
                stroke-width="4"
                stroke-linecap="round"
              />
              <path
                d="M404 190c0-18 8-28 14-28s14 10 14 28z"
                fill="#e8b93f"
              />
              <path
                d="M418 162c-10-14-6-30 0-36 6 6 10 22 0 36z"
                fill="#8fbf6a"
              />
              <path
                d="M418 162c12-12 26-12 32-6-6 8-20 12-32 6z"
                fill="#a9cf85"
              />
            </svg>
          </div>

          <div class="person-modes">
            <button
              type="button"
              :class="{ active: mode === 'remote' }"
              @click="mode = 'remote'"
            >
              {{ $t('personRemote') }}
            </button>
            <button
              type="button"
              :class="{ active: mode === 'onsite' }"
              @click="mode = 'onsite'"
            >
              {{ $t('personOnsite') }}
            </button>
          </div>

          <template v-if="mode === 'remote'">
            <div class="person-steps">
              <div class="person-steps-text">
                <p><span class="person-step-label">Step</span> <b class="person-step-no">1</b> {{ $t('personStepApply') }}　—　<b>2</b> {{ $t('personStepSubmit') }}　—　<b>3</b> {{ $t('personStepReview') }}</p>
                <small>{{ $t('personStepTime') }}</small>
              </div>
              <svg
                class="person-steps-art"
                viewBox="0 0 300 150"
                aria-hidden="true"
              >
                <rect
                  x="150"
                  y="18"
                  width="110"
                  height="86"
                  rx="4"
                  fill="#fdfbf4"
                  stroke="#efe3cd"
                  stroke-width="2"
                />
                <path
                  d="M154 88l26-26 20 16 24-30 32 40z"
                  fill="#e9dfc8"
                />
                <circle
                  cx="236"
                  cy="42"
                  r="8"
                  fill="#f2cf6a"
                />
                <path
                  d="M118 150h60"
                  stroke="#e6dbc6"
                  stroke-width="4"
                  stroke-linecap="round"
                />
                <path
                  d="M148 150l8-34 10 4 10-6-12 36z"
                  fill="#2c3a52"
                />
                <path
                  d="M176 104c14-10 30-6 38 2-8 10-26 12-38-2z"
                  fill="#e8b93f"
                />
                <circle
                  cx="96"
                  cy="70"
                  r="12"
                  fill="#2c3a52"
                />
                <path
                  d="M78 132c14-24 32-28 44-22 10 5 8 14-2 22z"
                  fill="#e8b93f"
                />
                <path
                  d="M60 120c0-16 6-26 12-26s12 10 12 26z"
                  fill="#c9a227"
                />
                <path
                  d="M72 96c-8-12-4-24 0-28 5 6 8 18 0 28z"
                  fill="#a9cf85"
                />
                <path
                  d="M72 96c10-10 22-10 27-5-5 7-17 10-27 5z"
                  fill="#8fbf6a"
                />
              </svg>
            </div>

            <div class="person-chip-row"><span class="person-chip">{{ $t('personPrepareTitle') }}</span></div>
            <ol class="person-list">
              <li
                v-for="doc in remoteDocs"
                :key="doc"
              >
                {{ $t(doc) }}
              </li>
            </ol>

            <div class="person-chip-row"><span class="person-chip">{{ $t('personMethodsTitle') }}</span></div>
            <ol class="person-list">
              <li
                v-for="method in remoteMethods"
                :key="method"
              >
                {{ $t(method) }}
              </li>
            </ol>
          </template>

          <template v-else>
            <div class="person-onsite">
              <p class="person-onsite-title">{{ $t('depHintTitle') }}</p>
              <p class="person-onsite-sub">{{ $t('personOnsiteSub') }}</p>
              <ol class="person-onsite-list">
                <li
                  v-for="doc in onsiteDocs"
                  :key="doc.title"
                >
                  <b>{{ $t(doc.title) }}</b>
                  <div
                    v-if="doc.note"
                    class="person-note"
                  >
                    <p
                      v-for="line in doc.note"
                      :key="line"
                    >
                      {{ $t(line) }}
                    </p>
                  </div>
                </li>
              </ol>
              <div class="person-office">
                <p>{{ $t('personOfficeHours') }}</p>
                <p>{{ $t('personOfficeAddress') }}</p>
                <p>{{ $t('personOfficePhone') }}</p>
              </div>
            </div>
          </template>

          <div
            v-if="mode === 'remote'"
            class="person-actions"
          >
            <a
              class="person-back"
              href="/bge/hk/zh-CN/user/kyc"
              >{{ $t('personBack') }}</a
            >
            <button
              class="person-next"
              type="button"
              @click="next"
            >
              {{ $t('personNext') }}
            </button>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
/* Aligned to customer-web pages/user/kyc/person/prepare.vue + components/kyc/*. */
.person-box{min-height:750px;padding:26px 24px 150px;border-radius:10px;background:#fff}
.person-title{display:inline-block;margin:0 0 24px;padding-bottom:0;border-bottom:4px solid #ffd633;color:#1f1f1f;font-size:20px;font-weight:500;line-height:30px}
.person-hero{position:relative;display:flex;align-items:center;gap:24px;max-width:955px;min-height:180px;margin-bottom:32px;padding:20px 360px 20px 20px;background:#fff9e8;overflow:hidden}
.person-hero-text b{display:block;color:#c99400;font-size:20px;font-weight:600}
.person-hero-text span{display:block;margin-top:4px;color:#6d7585;font-size:14px;font-weight:400;line-height:20px}
.person-hero-art{position:absolute;right:0;bottom:0;width:330px;height:172px}
/* AccountType tabs: 80px #f8f9fb tiles, active gets the #ffd633 frame and 16% fill. */
.person-modes{display:flex;gap:16px;max-width:955px;margin-bottom:32px}
.person-modes button{flex:1;box-sizing:border-box;height:80px;border:2px solid transparent;border-radius:8px;background:#f8f9fb;color:#6d7585;font-size:16px;font-weight:500;cursor:pointer}
.person-modes button.active{border-color:#ffd633;background:rgb(255 214 51 / 16%);color:#10151f}
.person-steps{position:relative;display:flex;align-items:center;max-width:955px;min-height:152px;margin:30px 0;padding:48px 32% 48px 30px;background:linear-gradient(68deg,rgb(255 249 232 / 42%) 0%,rgb(255 237 188 / 42%) 100%);overflow:hidden}
.person-steps-text p{margin:0;color:#606266;font-size:18px;font-weight:500;line-height:25px}
.person-step-label{margin-right:10px;color:#606266;font-size:24px;font-weight:500}
.person-step-no{color:#dfb200;font-size:20px;font-weight:500}
.person-steps-text small{display:block;margin:10px 0 20px;color:#c99400;font-size:14px;line-height:20px}
.person-steps-art{position:absolute;right:20px;bottom:0;width:280px;height:140px}
/* Section title band: 24px #dfb200 label with arrow, 1px rule underneath. */
.person-chip-row{display:flex;align-items:center;gap:18px;max-width:955px;margin:32px 0 24px;border-bottom:1px solid #c4c4c4}
.person-chip{position:relative;display:inline-block;min-width:0;height:24px;padding:0 50px;background:#dfb200;color:#fff;font-size:16px;font-weight:400;line-height:24px;clip-path:none}
.person-chip::after{position:absolute;right:-24px;bottom:0;width:0;height:0;border-top:24px solid transparent;border-bottom:24px solid #dfb200;border-right:24px solid transparent;border-left:24px solid transparent;content:''}
/* Document list: repo kyc-need-item, 14px/20 #10151f with 24px gaps. */
.person-list{max-width:955px;margin:0;padding:0;list-style:none;counter-reset:doc}
.person-list li{position:relative;counter-increment:doc;padding-left:28px;color:#10151f;font-size:14px;line-height:20px}
.person-list li + li{margin-top:24px}
.person-list li::before{content:counter(doc) ')';position:absolute;left:0;color:#10151f}
/* On-site block: repo kyc-need-box (#f8f9fb, 8px radius, 24px padding). */
.person-onsite{max-width:955px;padding:24px;border-radius:8px;background:#f8f9fb}
.person-onsite-title{position:relative;margin:0 0 10px;padding-left:20px;color:#10151f;font-size:14px;font-weight:400;line-height:30px}
.person-onsite-title::before{content:'';position:absolute;left:0;top:10px;width:10px;height:10px;background:#dfb200}
.person-onsite-sub{margin:24px 0;color:#10151f;font-size:14px;line-height:20px}
.person-onsite-list{margin:0;padding:0;list-style:none;counter-reset:doc}
.person-onsite-list > li{position:relative;counter-increment:doc;margin-bottom:24px;padding-left:30px;color:#10151f;font-size:14px;line-height:20px}
.person-onsite-list > li::before{content:counter(doc) ')';position:absolute;left:0}
.person-onsite-list b{font-weight:500}
.person-note{margin-top:8px}
.person-note p{margin:0 0 8px;color:#6d7585;font-size:12px;line-height:18px}
.person-office{margin-top:40px;padding-top:0}
.person-office p{margin:0 0 8px;color:#6d7585;font-size:14px;line-height:20px}
.person-actions{display:flex;justify-content:space-between;gap:24px;max-width:955px;margin-top:40px}
.person-back{display:inline-flex;align-items:center;justify-content:center;width:300px;height:50px;border:1px solid #dcdfe6;border-radius:8px;background:#fff;color:#606266;font-size:16px;font-weight:500;text-decoration:none}
.person-back:hover{border-color:#dfb200;color:#dfb200}
.person-next{width:300px;height:50px;border:1px solid #ffff38;border-radius:8px;background:#ffff38;color:#10151f;font-size:16px;font-weight:500;cursor:pointer}
.person-next:hover{border-color:#ebeb34;background:#ebeb34}
@media (max-width:1200px){.person-hero{padding:20px}.person-hero-art{position:static;width:100%;height:200px}.person-actions{flex-direction:column}.person-back,.person-next{width:100%}}
</style>
