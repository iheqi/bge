<script setup>
import { tr } from './i18n'
import SiteHeader from './SiteHeader.vue'
defineProps({ security: Boolean })
const cards = [
  [
    'a',
    '高级身份验证',
    '系统认证在认证政策和程式下，严格控制登录环境、补登/注销、多因素认证、白名单IP/闸道位址的内部密码和一次性密码。',
  ],
  [
    'b',
    '严格权限管理',
    '根据公司和使用者层面的授权政策和程式，系统授权严格控制具有不同登录许可权（介面、GUI）、一般许可权、工具组许可权和参考资料许可权的角色。',
  ],
  [
    'c',
    '数据加密',
    '所有应用程序、敏感数据及密码均采用业界领先的哈希与加密标准进行保护。传输中的数据通过高级TLS协议防护，确保您设备与我方服务器间的通信始终保持私密且不可篡改。',
  ],
  [
    'd',
    '全面审计追踪',
    '实施审计跟踪，以跟踪系统时间戳记、认证成功或失败、应用程式的启动、重启和错误、流程配置更新和市场操作行动。',
  ],
]
</script>
<template>
  <div class="company-page">
    <section
      class="company-hero"
      :class="{ security }"
    >
      <SiteHeader active="about" />
      <!--
      <header class="company-nav">
        <a
          class="otc-brand"
          href="/bge/hk/zh-CN/"
          ><img
            class="brand-logo brand-logo-full"
            src="/logo-bge-light.svg"
            alt="BGE"
            width="116"
            height="28"
        /></a>
        <nav>
          <a href="/bge/hk/zh-CN/">{{ $t('text000') }}</a
          ><a href="/bge/hk/zh-CN/market">{{ $t('text001') }}</a
          ><a href="/bge/hk/zh-CN/otc">{{ $t('text002') }}</a
          ><a href="/bge/hk/zh-CN/spot">{{ $t('text003') }}</a>
          <div
            ref="root"
            class="company-menu"
          >
            <button
              type="button"
              class="company-menu-trigger"
              :aria-expanded="open"
              @click="open = !open"
            >
              {{ $t('text004') }}<el-icon><ArrowDown /></el-icon>
            </button>
            <div
              v-show="open"
              class="company-dropdown"
            >
              <a
                href="/bge/hk/zh-CN/about"
                :class="{ selected: !security }"
                >{{ $t('text067') }}</a
              ><a
                href="/bge/hk/zh-CN/security"
                :class="{ selected: security }"
                >{{ $t('text068') }}</a
              >
            </div>
          </div>
        </nav>
        <div class="company-account">
          <a href="/bge/hk/zh-CN/user/report/spot">{{ $t('text005') }}</a
          ><a href="/bge/hk/zh-CN/user/assets">{{ $t('text006') }}</a
          ><MessageBell /><UserMenu /><LanguageSwitcher /><span
            class="account-divider"
            aria-hidden="true"
          ></span
          ><CurrencySwitcher />
        </div>
      </header> -->
      <div class="company-intro">
        <h1>{{ tr(security ? '安全' : '关于我们') }}</h1>
        <template v-if="!security"
          ><p>{{ $t('text081') }}<br />{{ $t('text082') }}</p>
          <p>{{ $t('text083') }}<br />{{ $t('text084') }}</p>
          <p>{{ $t('text085') }}<br />{{ $t('text086') }}</p></template
        >
        <p v-else>{{ $t('text087') }}<br />{{ $t('text088') }}</p>
      </div>
    </section>
    <main
      v-if="!security"
      class="company-body"
    >
      <section class="mission-grid">
        <article>
          <div class="mission-icon">⚑</div>
          <h2>{{ $t('text089') }}</h2>
          <p>{{ $t('text090') }}</p>
        </article>
        <article>
          <div class="mission-icon">◎</div>
          <h2>{{ $t('text091') }}</h2>
          <p>{{ $t('text092') }}</p>
        </article>
      </section>
      <section class="directors">
        <h2>{{ $t('text093') }}</h2>
        <article>
          <div>
            <h3>{{ $t('text094') }}</h3>
            <span>{{ $t('text095') }}</span>
          </div>
          <p>{{ $t('text096') }}</p>
        </article>
        <article>
          <div>
            <h3>{{ $t('text097') }}</h3>
            <span>{{ $t('text098') }}</span>
          </div>
          <p>{{ $t('text099') }}</p>
        </article>
      </section>
    </main>
    <main
      v-else
      class="company-body security-body"
    >
      <section class="security-row">
        <div>
          <h2>{{ $t('text100') }}</h2>
          <p>{{ $t('text101') }}<br />{{ $t('text102') }}</p>
        </div>
        <div class="security-illustration">▣<span>✓</span></div>
      </section>
      <section class="security-row reverse">
        <div class="security-illustration server">▤<span>₿</span></div>
        <div>
          <h2>{{ $t('text103') }}</h2>
          <p>{{ $t('text104') }}<br />{{ $t('text105') }}</p>
        </div>
      </section>
      <section class="system-security">
        <h2>{{ $t('text106') }}</h2>
        <p>{{ $t('text107') }}</p>
        <div class="security-grid">
          <article
            v-for="(card, index) in cards"
            :key="card[0]"
            :class="'security-card card-' + index"
          >
            <h3>
              <span>{{ tr(card[0]) }}</span
              >{{ tr(card[1]) }}
            </h3>
            <p>{{ tr(card[2]) }}</p>
            <div
              v-if="index === 0"
              class="identity-art"
            >
              ♙<span>✓</span>♙
            </div>
          </article>
        </div>
      </section>
    </main>
    <footer>
      <div class="footer-inner">
        <div class="otc-brand dark">
          <img
            class="brand-logo brand-logo-full"
            src="/logo-bge.svg"
            alt="BGE"
            width="116"
            height="28"
          />
        </div>
        <div>
          <h4>{{ $t('text004') }}</h4>
          <a href="/bge/hk/zh-CN/about">{{ $t('text067') }}</a
          ><a href="/bge/hk/zh-CN/security">{{ $t('text068') }}</a>
        </div>
        <div>
          <h4>{{ $t('text069') }}</h4>
          <a href="/bge/hk/zh-CN/spot">{{ $t('text003') }}</a
          ><a href="/bge/hk/zh-CN/otc">{{ $t('text002') }}</a>
          <h4 class="service">{{ $t('text108') }}</h4>
          <a href="/bge/hk/zh-CN/support/announcement">{{ $t('text109') }}</a>
        </div>
        <div>
          <h4>{{ $t('text070') }}</h4>
          <a>{{ $t('text071') }}</a
          ><a>{{ $t('text110') }}</a
          ><a>{{ $t('text111') }}</a
          ><a>{{ $t('text112') }}</a
          ><a>{{ $t('text113') }}</a
          ><a>{{ $t('text114') }}</a>
        </div>
        <div>
          <h4>{{ $t('text067') }}</h4>
          <a>{{ $t('text072') }}</a
          ><a>{{ $t('text115') }}<br />{{ $t('text116') }}</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* Aligned with customer-web pages/about.vue and pages/security.vue (styles live in company.css). */
.company-page {
  min-width: 1280px;
  background: #f6f6f6;
  color: #10151f;
}
/* about.vue: hero min-height 484 + title padding-top 180, top:-64 (repo header is 64px);
   the demo header is 64px inside the hero, so the visible hero is 466px (530 with header).
   The .company-page prefix outranks locales/layout.css's html[lang='en'] overrides. */
.company-page .company-hero {
  height: auto;
  min-height: 530px;
  padding-bottom: 40px;
  background: url('/images/about-bg.jpg') center top / cover no-repeat;
  color: #fff;
}
/* security.vue: fixed 484px hero with 170px bottom padding, visible 420px below the header. */
.company-page .company-hero.security {
  height: 484px;
  min-height: 484px;
  padding-bottom: 170px;
  background: url('/images/about-bg.jpg') center top / cover no-repeat;
}
.company-page .company-intro {
  max-width: 846px;
  margin: 0 auto;
  padding: 116px 0 0;
  text-align: center;
}
.company-page .company-intro h1 {
  margin: 0;
  font-size: 48px;
  font-weight: 700;
  line-height: 72px;
}
.company-page .company-intro p {
  margin: 10px 0;
  font-size: 16px;
  font-weight: 400;
  line-height: 32px;
}
.company-page .company-intro h1 + p {
  margin-top: 16px;
}
.company-page .company-hero.security .company-intro {
  max-width: 848px;
}
.company-page .company-hero.security .company-intro p {
  margin: 16px 0 40px;
}
.company-body {
  display: flow-root;
  background: #f6f6f6;
}
/* about-culture: 1024px row, two 480px columns, 100px icons, 32px/48 500 titles, 16px/24 secondary desc. */
.mission-grid {
  width: 1024px;
  max-width: none;
  margin: 56px auto 0;
  padding: 0;
  grid-template-columns: 480px 480px;
  gap: 64px;
}
.mission-icon {
  width: 100px;
  height: 100px;
  margin: 0 auto;
  color: #ffd500;
  font-size: 66px;
  line-height: 100px;
}
.mission-grid h2 {
  margin: 40px 0 0;
  color: #10151f;
  font-size: 32px;
  font-weight: 500;
  line-height: 48px;
}
.mission-grid p {
  margin: 24px 0 0;
  color: #6d7585;
  font-size: 16px;
  line-height: 24px;
  text-align: left;
}
/* about-team-director: 1024px block, 226px person column + 40px gap, 20px/30 names. */
.directors {
  width: 1024px;
  max-width: none;
  margin: 120px auto 0;
  padding: 0 0 160px;
}
.directors > h2 {
  margin: 0;
  color: #10151f;
  font-size: 32px;
  font-weight: 500;
  line-height: 48px;
}
.directors article {
  display: flex;
  grid-template-columns: none;
  gap: 0;
  margin: 40px 0;
}
.directors article > div {
  flex: 0 0 226px;
  width: 226px;
  margin-right: 40px;
}
.directors h3 {
  margin: 0;
  color: #10151f;
  font-size: 20px;
  font-weight: 500;
  line-height: 30px;
}
.directors span {
  display: block;
  margin-top: 8px;
  color: #6d7585;
  font-size: 16px;
  line-height: 24px;
}
.directors p {
  flex: 1;
  margin: 0;
  color: #6d7585;
  font-size: 14px;
  line-height: 24px;
  text-align: left;
}
/* security-culture: 1024px rows, 94px top gap, 160px between rows, images 984x760 -> 492x380. */
.security-body {
  padding-top: 94px;
}
.security-row {
  width: 1024px;
  max-width: none;
  min-height: 0;
  margin: 0 auto 160px;
  display: flex;
  gap: 0;
  align-items: center;
}
.security-row > div {
  flex: 1;
  min-width: 0;
}
.security-row > div:first-child {
  margin-right: 40px;
}
.security-row.reverse {
  padding-top: 0;
}
.security-row h2,
.system-security h2 {
  margin: 0;
  color: #10151f;
  font-size: 32px;
  font-weight: 500;
  line-height: 48px;
}
.security-row p {
  margin: 16px 0 0;
  color: #6d7585;
  font-size: 16px;
  font-weight: 400;
  line-height: 24px;
}
.security-illustration {
  width: 100%;
  height: 380px;
  border-radius: 0;
  box-shadow: none;
  color: #ffd500;
  font-size: 170px;
}
.security-illustration.server {
  font-size: 180px;
}
/* security-container: 1024px, 24px gap, a spans two rows, b/c stacked right, d 204px full width. */
.system-security {
  width: 1024px;
  max-width: none;
  margin: 56px auto 0;
  padding-bottom: 160px;
}
.system-security > p {
  margin: 16px 0 40px;
  color: #6d7585;
  font-size: 16px;
  font-weight: 400;
  line-height: 24px;
}
.security-grid {
  grid-template-columns: repeat(2, calc(50% - 12px));
  grid-gap: 24px;
  grid-template-rows: 1fr 1fr 204px;
  margin-top: 0;
}
.security-card {
  padding: 40px 40px 0;
  border-radius: 24px;
  background: #f8f9fb;
  min-height: 0;
}
.security-card h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 64px;
  color: #10151f;
  font-size: 32px;
  font-weight: 500;
  line-height: 48px;
}
.security-card h3 span {
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  margin-right: 0;
  border-radius: 50%;
  background: #ffff38;
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
  line-height: 36px;
}
.security-card p {
  margin: 0;
  color: #6d7585;
  font-size: 16px;
  font-weight: 400;
  line-height: 24px;
}
.card-0 {
  grid-column: 1;
  grid-row: 1 / 3;
  min-height: 753px;
}
.card-0 p {
  min-height: 256px;
}
.card-1 {
  grid-column: 2;
  grid-row: 1;
  min-height: 0;
}
.card-2 {
  grid-column: 2;
  grid-row: 2;
  min-height: 0;
}
.card-3 {
  grid-column: 1 / 3;
  grid-row: 3;
  min-height: 204px;
}
.card-3 h3 {
  margin-bottom: 40px;
}
.identity-art {
  left: 40px;
  right: 40px;
  bottom: 0;
  height: 345px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffd400;
  font-size: 110px;
}
.identity-art span {
  font-size: 50px;
  color: #fff;
}
</style>
