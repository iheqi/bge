<script setup>
import { ElMessage } from 'element-plus'
import { CircleCheck, CopyDocument, CreditCard, Grid, SwitchButton } from '@element-plus/icons-vue'
import { tr } from './i18n'
import { accountId, kycVerified, signOut } from './session'
import { restricted } from './accountGate'
import { computed } from 'vue'
const email = 'heqi**gic@gmail.com'
// The panel shows the UID of the account that is signed in.
const uid = computed(() => accountId.value ?? '—')
// Element Plus icons are used where the design has an equivalent; the shield, percent and
// API marks are drawn inline so the menu keeps the artwork of the design reference.
const links = [
  { label: '总览', path: 'dashboard', icon: Grid },
  { label: '身份认证', path: 'kyc', icon: CircleCheck },
  { label: '账户安全', path: 'security', custom: 'shield' },
  { label: '收付款管理', path: 'payment/fiat', icon: CreditCard },
  // 费率中心 is gated: a fee tier only means something once the client has passed verification.
  { label: '费率中心', path: 'fees', custom: 'percent', kyc: true },
  { label: 'API管理', path: 'api', custom: 'api' },
]
const visibleLinks = computed(() => links.filter((item) => !item.kyc || kycVerified.value))
// 受限登录时只有身份认证入口可用，其余置灰并显示禁止提示。
const disabled = (item) => restricted.value && item.path !== 'kyc'
function logout() {
  signOut()
}
async function copyUid() {
  try {
    await navigator.clipboard.writeText(uid.value)
    ElMessage.success(tr('UID 已复制'))
  } catch {
    /* The browser can block clipboard access; the UID stays readable. */
  }
}
</script>

<template>
  <div class="account-menu">
    <el-popover
      placement="bottom"
      trigger="hover"
      :show-after="0"
      :hide-after="100"
      :offset="1"
      :width="200"
      :show-arrow="false"
      popper-class="account-menu-popper"
      :teleported="false"
    >
      <template #reference>
        <a
          class="avatar"
          href="/bge/hk/zh-CN/user/dashboard"
          :aria-label="$t('text184')"
          aria-haspopup="menu"
        >
          <img
            src="/avatar.png"
            alt=""
            width="30"
            height="30"
            style="height: 30px; width: 30px"
          />
        </a>
      </template>
      <div class="account-menu-panel">
        <div class="account-menu-profile">
          <img
            class="account-menu-avatar"
            src="/avatar.png"
            alt=""
            width="48"
            height="48"
          />
          <b>{{ email }}</b>
          <small
            >UID: {{ uid
            }}<button
              type="button"
              class="account-menu-copy"
              :aria-label="tr('复制 UID')"
              @click="copyUid"
            >
              <el-icon><CopyDocument /></el-icon></button
          ></small>
        </div>
        <nav
          class="account-menu-list"
          role="menu"
        >
          <a
            v-for="item in visibleLinks"
            :key="item.path"
            role="menuitem"
            :href="disabled(item) ? undefined : '/bge/hk/zh-CN/user/' + item.path"
            :class="{ disabled: disabled(item) }"
            :title="disabled(item) ? $t('accountRestrictedTip') : undefined"
            :aria-disabled="disabled(item)"
            @click="disabled(item) ? $event.preventDefault() : undefined"
          >
            <span class="account-menu-icon">
              <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
              <svg
                v-else-if="item.custom === 'shield'"
                viewBox="0 0 24 24"
              >
                <path d="M12 2.6 20 5.6v5.7c0 5.2-3.4 8.8-8 10.3-4.6-1.5-8-5.1-8-10.3V5.6Z" />
                <path d="m8.6 11.8 2.5 2.5 4.7-4.9" />
              </svg>
              <svg
                v-else-if="item.custom === 'percent'"
                viewBox="0 0 24 24"
              >
                <circle
                  cx="7"
                  cy="7"
                  r="3.5"
                />
                <circle
                  cx="17"
                  cy="17"
                  r="3.5"
                />
                <path d="M19.5 4.5 4.5 19.5" />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
              >
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                />
                <path d="M7.4 12h7.8" />
                <path d="m12.6 8.9 3.1 3.1-3.1 3.1" />
              </svg>
            </span>
            {{ tr(item.label) }}
          </a>
          <a
            role="menuitem"
            href="/bge/hk/zh-CN/"
            @click="logout"
          >
            <span class="account-menu-icon"
              ><el-icon><SwitchButton /></el-icon
            ></span>
            {{ $t('text349') }}
          </a>
        </nav>
      </div>
    </el-popover>
    <!-- The personal centre is a changed module too: its overview now carries real balances and
         the account pages behind this entry are the ones the verification gate covers. -->
    <em class="nav-tag nav-tag-edit account-menu-tag">{{ $t('demoTagModified') }}</em>
  </div>
</template>

<style scoped>
.account-menu {
  display: flex;
  align-items: center;
  align-self: stretch;
  gap: 6px;
}
/* The chip is last in the row, so it takes the right-most slot and the avatar shifts over. */
.account-menu-tag {
  margin: 0;
  pointer-events: none;
}
.account-menu .avatar {
  /* The trigger fills the header so the panel opens flush below it. */
  align-self: stretch;
  height: auto;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}
.account-menu-panel {
  box-sizing: border-box;
  width: 200px;
  padding: 8px 0 16px;
  background: #2c323f;
  color: #fff;
  border-radius: 16px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
  overflow: hidden;
}
.account-menu-profile {
  padding: 16px 16px 0;
  text-align: center;
}
.account-menu-avatar {
  display: block;
  margin: 0 auto;
  border-radius: 50%;
}
.account-menu-profile b {
  display: block;
  margin-top: 16px;
  font-size: 14px;
  font-weight: 500;
  line-height: 24px;
}
.account-menu-profile small {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 4px;
  color: #778498;
  font-size: 12px;
  line-height: 18px;
}
.account-menu-copy {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  height: auto;
  margin-left: 4px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font-size: 13px;
  cursor: pointer;
}
.account-menu-copy:hover,
.account-menu-copy:focus-visible {
  color: #fff;
}
.account-menu-list {
  display: block;
  margin-top: 8px;
}
.account-menu-list a {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 26px;
  border-radius: 0;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s linear;
}
.account-menu-list a:hover,
.account-menu-list a:focus-visible {
  background: #383f4f;
  color: #ffff38;
}
.account-menu-list a.disabled {
  color: #5c6573;
  cursor: not-allowed;
}
.account-menu-list a.disabled:hover,
.account-menu-list a.disabled:focus-visible {
  background: transparent;
  color: #5c6573;
}
.account-menu-icon {
  display: flex;
  flex: 0 0 18px;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin-right: 16px;
  font-size: 18px;
}
.account-menu-icon svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>

<!-- ElPopover renders this wrapper outside the component scope. -->
<style>
.account-menu-popper.el-popover {
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}
</style>
