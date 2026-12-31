<script setup>
import { computed } from 'vue'
import { Grid, Wallet, User, Lock, Briefcase, Connection, Discount } from '@element-plus/icons-vue'
import { tr } from './i18n'
import { kycVerified } from './session'
import { routePath } from './route'
import { restricted } from './accountGate'
const path = routePath()
const links = [
  ['总览', '/bge/hk/zh-CN/user/dashboard', Grid],
  ['身份认证', '/bge/hk/zh-CN/user/kyc', User],
  ['账户安全', '/bge/hk/zh-CN/user/security', Lock],
  ['收付款管理', '/bge/hk/zh-CN/user/payment/fiat', Briefcase, 'edit'],
  // 费率中心 moved here from the avatar menu. Verification is what makes a fee tier meaningful,
  // so a client who has not passed it does not see the entry at all.
  ['费率中心', '/bge/hk/zh-CN/user/fees', Discount, 'edit', true],
  ['API管理', '/bge/hk/zh-CN/user/api', Connection, 'edit'],
]
const visibleLinks = computed(() => links.filter((link) => !link[4] || kycVerified.value))
// 受限登录时只有身份认证可用，其余入口置灰并显示禁止提示。
const disabled = (href) => restricted.value && !href.includes('/user/kyc')
const isActive = (href) => {
  if (href.endsWith('/report/spot')) return path.includes('/user/report')
  if (href.endsWith('/payment/fiat')) return path.includes('/user/payment')
  return path === href || path.startsWith(`${href}/`)
}
</script>
<template>
  <aside class="user-sidebar">
    <a
      v-for="[label, href, icon, tag] in visibleLinks"
      :key="href"
      :href="disabled(href) ? undefined : href"
      :class="{ sel: isActive(href), disabled: disabled(href) }"
      :title="disabled(href) ? $t('accountRestrictedTip') : undefined"
      :aria-disabled="disabled(href)"
      @click="disabled(href) ? $event.preventDefault() : undefined"
    >
      <el-icon><component :is="icon" /></el-icon>{{ tr(label)
      }}<em
        v-if="tag"
        class="nav-tag nav-tag-edit sidebar-tag"
        >{{ $t('demoTagModified') }}</em
      ></a
    >
  </aside>
</template>
<style scoped>
/* Repo common/AssetsMenu.vue: 200px white rail, 32px top offset, 1px divider, #f7f7f7 active row. */
.user-sidebar {
  width: 200px;
  flex: 0 0 200px;
  min-height: calc(100vh - 64px - 320px);
  padding-top: 32px;
  background: #fff;
  border-right: 1px solid #ebeef5;
}
.user-sidebar a {
  display: flex;
  align-items: center;
  gap: 0;
  height: 56px;
  padding: 0 0 0 39px;
  color: #131415;
  text-decoration: none;
  white-space: nowrap;
  font-size: 14px;
  border-right: 1px solid transparent;
  overflow: hidden;
}
.user-sidebar a.sel {
  background: #f7f7f7;
  border-right-color: #ffff38;
}
.user-sidebar a.sel :deep(.el-icon) {
  color: #dfb200;
}
.user-sidebar a.disabled {
  color: #c0c4cc;
  cursor: not-allowed;
}
.user-sidebar :deep(.el-icon) {
  margin-right: 6px;
  font-size: 21px;
}
.sidebar-tag {
  margin-left: 8px;
}
</style>
