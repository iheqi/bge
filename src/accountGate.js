import { computed } from 'vue'
import { accountId } from './session'
import { passkeysOf } from './passkeys'

// 受限登录：当前账号还没有绑定任何通行密钥。此类账号通过 OTP 登录后，只能提交 KYC（未认证）
// 或等待面核临时链接（已认证），其余页面入口全部置灰并禁止访问。
export const restricted = computed(
  () => Boolean(accountId.value) && passkeysOf(accountId.value).length === 0,
)

// 受限账号可访问的路径白名单；其余 /user/* 页面在 App.vue 里重定向回 KYC / 待绑定页。
export const restrictedAllowed = (path) =>
  path.includes('/user/kyc') || path.includes('/passkey-pending')
