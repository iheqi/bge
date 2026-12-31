<script setup>
import LanguageSwitcher from './LanguageSwitcher.vue'
import CurrencySwitcher from './CurrencySwitcher.vue'
import { tr } from './i18n'
import UserMenu from './UserMenu.vue'
import MessageBell from './MessageBell.vue'
import { ArrowDown } from '@element-plus/icons-vue'
import SiteHeader from './SiteHeader.vue'
// 基础费率 is public information, so it is published here rather than behind the sign-in. The fee
// centre shows the same numbers with the client's own tier discount applied.
const spotFeeRows = [
  ['BTC/USDC', '0.20%', '0.25%'],
  ['ETH/USDC', '0.20%', '0.25%'],
  ['BTC/HKD', '0.20%', '0.25%'],
  ['USDT/HKD', '0.20%', '0.25%'],
]
const otcFeeRows = [
  ['BTC/USDC', '0.15%', '0.15%'],
  ['ETH/USDC', '0.15%', '0.15%'],
  ['BTC/HKD', '0.10%', '0.10%'],
  ['USDT/HKD', '0.05%', '0.05%'],
]
const withdrawFeeRows = [
  ['BTC', 'Bitcoin', '0.00012000 BTC'],
  ['ETH', 'ERC20', '0.00400000 ETH'],
  ['USDT', 'TRC20', '10.00000000 USDT'],
  ['USDC', 'ERC20', '10.00000000 USDC'],
]
</script>

<template>
  <div class="page">
    <SiteHeader active="home" />
    <!--
    <header class="nav">
      <div class="brand">
        <img
          class="brand-logo brand-logo-full"
          src="/logo-bge-light.svg"
          alt="BGE"
          width="116"
          height="28"
        />
      </div>
      <nav class="main-links">
        <a
          class="active"
          href="/bge/hk/zh-CN/"
          >{{ $t('text000') }}</a
        ><a href="/bge/hk/zh-CN/market">{{ $t('text001') }}</a
        ><a href="/bge/hk/zh-CN/otc">{{ $t('text002') }}</a
        ><a href="/bge/hk/zh-CN/spot">{{ $t('text003') }}</a
        ><a
          class="company"
          href="/bge/hk/zh-CN/about"
          >{{ $t('text004') }}<el-icon><ArrowDown /></el-icon
        ></a>
      </nav>
      <div class="right-links">
        <a href="/bge/hk/zh-CN/user/report/spot">{{ $t('text005') }}</a
        ><a href="/bge/hk/zh-CN/user/assets">{{ $t('text006') }}</a
        ><MessageBell /><UserMenu /><LanguageSwitcher /><span
          class="account-divider"
          aria-hidden="true"
        ></span
        ><CurrencySwitcher />
      </div>
    </header> -->

    <main>
      <section class="hero">
        <div class="hero-inner">
          <h1>{{ $t('text117') }}<br />{{ $t('text118') }}</h1>
          <div
            class="hero-art"
            aria-hidden="true"
          >
            <div class="coin coin-back">₿</div>
            <div class="card-art"><span></span></div>
          </div>
        </div>
        <div class="news">
          <span class="slider"></span>
          <div>{{ $t('text119') }}</div>
        </div>
      </section>

      <section class="about">
        <h2>{{ $t('text120') }}</h2>
        <div class="about-row company-row">
          <div class="scene scene-hk">
            <div class="disc">✦</div>
            <div class="disc coin-hk">◆</div>
          </div>
          <div class="copy">
            <h3>{{ $t('text121') }}</h3>
            <p>{{ $t('text122') }}</p>
            <strong><span class="hk-icon">✤</span>{{ $t('text123') }}</strong>
          </div>
        </div>
        <div class="about-row safety-row">
          <div class="copy">
            <h3>{{ $t('text124') }}</h3>
            <ul>
              <li>{{ $t('text125') }}</li>
              <li>{{ $t('text126') }}</li>
              <li>{{ $t('text127') }}</li>
              <li>{{ $t('text128') }}</li>
            </ul>
          </div>
          <div class="scene shield-scene">
            <div class="shield">✓</div>
            <div class="coin green">₮</div>
            <div class="coin gold">₿</div>
          </div>
        </div>
      </section>

      <section class="public-fees">
        <div class="public-fees-inner">
          <h2>{{ $t('feeHomeTitle') }}</h2>
          <p class="public-fees-note">{{ $t('feeHomeNote') }}</p>
          <div class="public-fees-grid">
            <div class="public-fee-card">
              <h3>{{ $t('feePublicSpot') }}</h3>
              <table>
                <thead>
                  <tr>
                    <th>{{ $t('text432') }}</th>
                    <th>{{ $t('text428') }}</th>
                    <th>{{ $t('text429') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in spotFeeRows"
                    :key="row[0]"
                  >
                    <td>{{ row[0] }}</td>
                    <td>{{ row[1] }}</td>
                    <td>{{ row[2] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="public-fee-card">
              <h3>{{ $t('feePublicOtc') }}</h3>
              <table>
                <thead>
                  <tr>
                    <th>{{ $t('text432') }}</th>
                    <th>{{ $t('text400') }}</th>
                    <th>{{ $t('text401') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in otcFeeRows"
                    :key="row[0]"
                  >
                    <td>{{ row[0] }}</td>
                    <td>{{ row[1] }}</td>
                    <td>{{ row[2] }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="public-fee-card">
              <h3>{{ $t('feePublicWithdraw') }}</h3>
              <table>
                <thead>
                  <tr>
                    <th>{{ $t('text433') }}</th>
                    <th>{{ $t('text434') }}</th>
                    <th>{{ $t('text437') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in withdrawFeeRows"
                    :key="row[0]"
                  >
                    <td>{{ row[0] }}</td>
                    <td>{{ row[1] }}</td>
                    <td>{{ row[2] }}</td>
                  </tr>
                </tbody>
              </table>
              <p class="public-fee-note">{{ $t('feePublicWithdrawNote') }}</p>
            </div>
          </div>
          <a
            class="public-fees-more"
            href="/bge/hk/zh-CN/user/fee-standard"
            >{{ $t('text419') }} ›</a
          >
          <div class="fee-example">
            <h3 class="fee-example-title">{{ $t('text442') }}</h3>
            <table>
              <tr>
                <th>{{ $t('text443') }}</th>
                <th>{{ $t('text444') }}</th>
              </tr>
              <tr>
                <td class="fee-example-desc">{{ $t('text445') }}</td>
                <td class="fee-example-desc">{{ $t('text446') }}</td>
              </tr>
            </table>
            <h3 class="fee-example-title fee-example-gap">{{ $t('text447') }}</h3>
            <p class="sub-title">{{ $t('text448') }}</p>
            <p class="table-desp">{{ $t('text449') }}</p>
            <table>
              <tr>
                <th>{{ $t('text451') }}</th>
                <th>{{ $t('text452') }}</th>
                <th>{{ $t('text454') }}</th>
                <th>{{ $t('text456') }}</th>
                <th>{{ $t('text457') }}</th>
                <th>{{ $t('text458') }}</th>
              </tr>
              <tr>
                <td rowspan="2">25,000.00 USDC</td>
                <td rowspan="2">2 BTC</td>
                <td rowspan="2">50,000.00 USDC</td>
                <td>Maker</td>
                <td>2 * 0.2%=0.004 BTC</td>
                <td>2-0.004=1.996 BTC</td>
              </tr>
              <tr>
                <td>Taker</td>
                <td>2 * 0.3%=0.006 BTC</td>
                <td>2-0.006=1.994 BTC</td>
              </tr>
            </table>
            <p class="table-desp">{{ $t('text450') }}</p>
            <table>
              <tr>
                <th>{{ $t('text451') }}</th>
                <th>{{ $t('text453') }}</th>
                <th>{{ $t('text455') }}</th>
                <th>{{ $t('text456') }}</th>
                <th>{{ $t('text457') }}</th>
                <th>{{ $t('text458') }}</th>
              </tr>
              <tr>
                <td rowspan="2">25,000.00 USDC</td>
                <td rowspan="2">2 BTC</td>
                <td rowspan="2">50,000.00 USDC</td>
                <td>Maker</td>
                <td>50,000 * 0.2%=100 USDC</td>
                <td>50,000-100=49,900 USDC</td>
              </tr>
              <tr>
                <td>Taker</td>
                <td>50,000 * 0.3%=150 USDC</td>
                <td>50,000-150=49,850 USDC</td>
              </tr>
            </table>
          </div>
        </div>
      </section>
    </main>

    <footer>
      <div class="footer-inner">
        <a
          class="brand footer-brand"
          href="/bge/hk/zh-CN/"
          ><img
            class="brand-logo brand-logo-full"
            src="/logo-bge.svg"
            alt="BGE"
            width="116"
            height="28"
        /></a>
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
          <a href="#">{{ $t('text071') }}</a
          ><a href="#">{{ $t('text110') }}</a
          ><a href="#">{{ $t('text111') }}</a
          ><a href="#">{{ $t('text112') }}</a
          ><a href="#">{{ $t('text113') }}</a
          ><a href="#">{{ $t('text114') }}</a>
        </div>
        <div class="contact">
          <h4>{{ $t('text067') }}</h4>
          <a href="mailto:cs@bg.exchange">{{ $t('text072') }}</a
          ><a href="#">{{ $t('text115') }}<br />{{ $t('text116') }}</a>
        </div>
      </div>
      <div class="legal">
        <span>BGE@2026</span>
        <p>{{ $t('text129') }}</p>
      </div>
    </footer>
  </div>
</template>
