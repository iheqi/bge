<script setup>
import LanguageSwitcher from './LanguageSwitcher.vue'
import CurrencySwitcher from './CurrencySwitcher.vue'
import UserMenu from './UserMenu.vue'
import MessageBell from './MessageBell.vue'
import { CaretBottom } from '@element-plus/icons-vue'
import { computed } from 'vue'
import { i18n } from './i18n'
import { loggedIn } from './session'
import { restricted } from './accountGate'
const props = defineProps({
  active: { type: String, default: '' },
  // Pages that are not signed in show the login/register pair instead of the account menu.
  guest: Boolean,
  // OTC keeps its own call to action next to the account area.
  contact: Boolean,
})
// Signed-out visitors see the plain header: no order or asset menus and no bell.
const showGuest = computed(() => props.guest || !loggedIn.value)
// 受限登录（未绑定通行密钥）时，除身份认证外的入口全部置灰并禁止访问。
const navLocked = computed(() => restricted.value)
// The badges mark what this demo build added or reworked, so a reviewer sees it in the nav.
const tagText = (tag) => i18n.global.t(tag === 'new' ? 'demoTagNew' : 'demoTagModified')
// 订单 and 资产 open the same kind of hover panel as 公司, so every header entry can be
// reached in one click. The first page of each menu names the sub page it leads to.
const menus = [
  {
    active: 'report',
    label: 'text005',
    tag: 'edit',
    href: '/bge/hk/zh-CN/user/report/spot',
    width: 168,
    popper: 'site-header-orders-popper',
    links: [
      { label: 'text289', href: '/bge/hk/zh-CN/user/report/spot' },
      { label: 'text290', href: '/bge/hk/zh-CN/user/report/wallet' },
      // OTC gained intent and match detail pages plus the 新增 labels on its actions.
      { label: 'text291', href: '/bge/hk/zh-CN/user/report/otc-orders', tag: 'edit' },
      { label: 'text292', href: '/bge/hk/zh-CN/user/report/settle' },
    ],
  },
  {
    active: 'assets',
    label: 'text006',
    tag: 'edit',
    href: '/bge/hk/zh-CN/user/assets',
    width: 168,
    popper: 'site-header-assets-popper',
    links: [
      { label: 'text333', href: '/bge/hk/zh-CN/user/assets?account=fund' },
      { label: 'text334', href: '/bge/hk/zh-CN/user/assets?account=trade' },
    ],
  },
]
</script>
<template>
  <header class="site-header">
    <a
      class="site-header-brand"
      :href="navLocked ? undefined : '/bge/hk/zh-CN/'"
      :class="{ disabled: navLocked }"
      :title="navLocked ? $t('accountRestrictedTip') : undefined"
      @click="navLocked ? $event.preventDefault() : undefined"
      ><img
        src="/logo-bge-light.svg"
        alt="BGE"
        width="116"
        height="28"
    /></a>
    <nav class="site-header-nav">
      <a
        :class="{ active: active === 'home', disabled: navLocked }"
        :href="navLocked ? undefined : '/bge/hk/zh-CN/'"
        :title="navLocked ? $t('accountRestrictedTip') : undefined"
        @click="navLocked ? $event.preventDefault() : undefined"
        >{{ $t('text000') }}</a
      >
      <a
        :class="{ active: active === 'market', disabled: navLocked }"
        :href="navLocked ? undefined : '/bge/hk/zh-CN/market'"
        :title="navLocked ? $t('accountRestrictedTip') : undefined"
        @click="navLocked ? $event.preventDefault() : undefined"
        >{{ $t('text001') }}<em class="nav-tag nav-tag-new">{{ tagText('new') }}</em></a
      >
      <a
        :class="{ active: active === 'otc', disabled: navLocked }"
        :href="navLocked ? undefined : '/bge/hk/zh-CN/otc'"
        :title="navLocked ? $t('accountRestrictedTip') : undefined"
        @click="navLocked ? $event.preventDefault() : undefined"
        >{{ $t('text002') }}<em class="nav-tag nav-tag-edit">{{ tagText('edit') }}</em></a
      >
      <a
        :class="{ active: active === 'spot', disabled: navLocked }"
        :href="navLocked ? undefined : '/bge/hk/zh-CN/spot'"
        :title="navLocked ? $t('accountRestrictedTip') : undefined"
        @click="navLocked ? $event.preventDefault() : undefined"
        >{{ $t('text003') }}</a
      >
      <el-popover
        placement="bottom"
        trigger="hover"
        :show-after="0"
        :hide-after="100"
        :offset="1"
        :width="100"
        :show-arrow="false"
        :disabled="navLocked"
        popper-class="site-header-company-popper"
        :teleported="false"
      >
        <template #reference>
          <div class="site-header-company-reference">
            <a
              :class="{ active: active === 'about', disabled: navLocked }"
              :href="navLocked ? undefined : '/bge/hk/zh-CN/about'"
              :title="navLocked ? $t('accountRestrictedTip') : undefined"
              class="site-header-company-trigger"
              @click="navLocked ? $event.preventDefault() : undefined"
            >
              {{ $t('text004') }}<el-icon><CaretBottom /></el-icon>
            </a>
          </div>
        </template>
        <nav
          class="site-header-company-menu"
          :aria-label="$t('companyMenu')"
        >
          <a
            :class="{ active: active === 'about' }"
            href="/bge/hk/zh-CN/about"
            >{{ $t('text067') }}</a
          >
          <a href="/bge/hk/zh-CN/security">{{ $t('text068') }}</a>
        </nav>
      </el-popover>
    </nav>
    <div class="site-header-right">
      <el-popover
        v-for="menu in showGuest ? [] : menus"
        :key="menu.active"
        placement="bottom"
        trigger="hover"
        :show-after="0"
        :hide-after="100"
        :offset="1"
        :width="menu.width"
        :show-arrow="false"
        :disabled="navLocked"
        :popper-class="'site-header-menu-popper ' + menu.popper"
        :teleported="false"
      >
        <template #reference>
          <div class="site-header-menu-reference">
            <a
              :class="{ active: active === menu.active, disabled: navLocked }"
              :href="navLocked ? undefined : menu.href"
              :title="navLocked ? $t('accountRestrictedTip') : undefined"
              @click="navLocked ? $event.preventDefault() : undefined"
              >{{ $t(menu.label)
              }}<em
                v-if="menu.tag"
                class="nav-tag"
                :class="'nav-tag-' + menu.tag"
                >{{ tagText(menu.tag) }}</em
              ></a
            >
          </div>
        </template>
        <nav
          class="site-header-dropdown"
          :aria-label="$t(menu.label)"
        >
          <a
            v-for="link in menu.links"
            :key="link.href"
            :href="link.href"
            >{{ $t(link.label)
            }}<em
              v-if="link.tag"
              class="nav-tag"
              :class="'nav-tag-' + link.tag"
              >{{ tagText(link.tag) }}</em
            ></a
          >
        </nav>
      </el-popover>
      <MessageBell v-if="!showGuest && !navLocked" />
      <template v-if="showGuest"
        ><a href="/bge/hk/zh-CN/login">{{ $t('text212') }}</a
        ><button
          type="button"
          class="site-header-register"
        >
          {{ $t('text213') }}
        </button></template
      >
      <UserMenu v-else />
      <button
        v-if="contact"
        type="button"
        class="site-header-contact"
      >
        {{ $t('text213') }}
      </button>
      <LanguageSwitcher /><span class="site-header-divider"></span><CurrencySwitcher />
    </div>
  </header>
</template>
<style>
.site-header {
  height: 72px;
  min-width: 1100px;
  padding: 0 40px;
  display: flex;
  align-items: center;
  gap: 42px;
  background: #090e13;
  color: #c8cbd0;
  font-size: 14px;
}
.site-header-brand {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
}
.site-header-brand img {
  display: block;
  width: 116px;
  height: 28px;
}
.site-header-nav,
.site-header-right {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  white-space: nowrap;
}
.site-header-nav {
  align-self: stretch;
  gap: 38px;
}
.site-header-right {
  gap: 29px;
  margin-left: auto;
  align-self: stretch;
}
.site-header a {
  color: inherit;
  text-decoration: none;
}
.site-header-nav a.active,
.site-header-right a.active {
  color: #fff;
}
.site-header a.disabled {
  color: #5c6573;
  cursor: not-allowed;
}
.nav-tag {
  margin-left: 6px;
  padding: 0 5px;
  border-radius: 4px;
  font-size: 11px;
  font-style: normal;
  line-height: 16px;
  vertical-align: 1px;
}
.nav-tag-new {
  background: #f5ff18;
  color: #111;
}
.nav-tag-edit {
  background: #f15a64;
  color: #fff;
}
.site-header-company-reference {
  display: flex;
  align-items: center;
  align-self: stretch;
}
.site-header-company-trigger {
  display: flex;
  align-items: center;
  gap: 4px;
}
.site-header-company-trigger .el-icon {
  font-size: 12px;
}
.site-header-company-menu {
  display: flex;
  flex-direction: column;
}
.site-header .site-header-company-menu a {
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 8px;
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
}
.site-header .site-header-company-menu a:hover,
.site-header .site-header-company-menu a.active {
  background: #343b49;
  color: #fff;
}
.site-header .site-header-menu-popper a {
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 8px;
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
}
.site-header .site-header-menu-popper a:hover,
.site-header .site-header-menu-popper a.active {
  background: #343b49;
  color: #fff;
}
.site-header-menu-reference {
  display: flex;
  align-items: center;
  align-self: stretch;
}
.site-header-dropdown {
  display: flex;
  flex-direction: column;
}
.site-header-divider {
  height: 16px;
  border-left: 1px solid #41464d;
}
.site-header-register,
.site-header-contact {
  height: 36px;
  padding: 0 20px;
  border: 0;
  border-radius: 9px;
  background: #f5ff18;
  color: #111;
  font: inherit;
  cursor: pointer;
}
.site-header-company-popper.el-popover,
.site-header-orders-popper.el-popover,
.site-header-assets-popper.el-popover {
  min-width: 0;
  padding: 8px;
  border: 0;
  background: #272c37;
  border-radius: 16px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
}
</style>
