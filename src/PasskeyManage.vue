<script setup>
// 通行密钥管理 is a permanent page under 账户安全, mirroring the customer-web page: a table of bound
// credentials with 重命名/删除, an 添加通行密钥 flow that starts with 2FA on the first key and with
// an existing key afterwards, plus the 了解更多 introduction. The passkey itself is simulated.
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import Footer from './Footer.vue'
import VerifyDialog from './VerifyDialog.vue'
import PasskeyGuard from './PasskeyGuard.vue'
import { i18n } from './i18n'
import { go, routeSearch } from './route'
import {
  MAX_PASSKEYS,
  addPasskey,
  canAddPasskey,
  clearPasskeys,
  passkeyOnThisDevice,
  passkeys,
  removePasskey,
  renamePasskey,
} from './passkeys'

const t = (key, params) => i18n.global.t(key, params)
// ?force=1 is how login sends a verified client here when nothing is bound yet.
const forced = new URLSearchParams(routeSearch()).get('force') === '1'
// True once this device holds a key; a forced client with keys on other devices has to add one.
const deviceHasKey = computed(() => Boolean(passkeyOnThisDevice(passkeys.value)))

const learnMoreOpen = ref(false)
const registering = ref(false)
// 首次绑定走 2FA，之后新增或删除先验证已有通行密钥；产品也允许回退到验证码。
const addVerifyOpen = ref(false)
const addGuardOpen = ref(false)
const deleteGuardOpen = ref(false)
const deleteVerifyOpen = ref(false)
const pendingDelete = ref(null)
const renameOpen = ref(false)
const renameName = ref('')
const renaming = ref(null)

// The product names a new key after the device; the demo reads the same two facts from the UA.
function deviceName() {
  const ua = navigator.userAgent
  const os = /iPhone|iPad/.test(ua)
    ? 'iOS'
    : /Macintosh/.test(ua)
      ? 'macOS'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Android/.test(ua)
          ? 'Android'
          : 'Device'
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Chrome\//.test(ua)
      ? 'Chrome'
      : /Safari\//.test(ua)
        ? 'Safari'
        : /Firefox\//.test(ua)
          ? 'Firefox'
          : 'Browser'
  return `${os} · ${browser}`
}

function startAdd() {
  if (!canAddPasskey.value) return ElMessage.warning(t('passkeyAtLimit'))
  if (typeof window === 'undefined' || !('PublicKeyCredential' in window))
    return ElMessage.error(t('passkeyBrowserUnsupported'))
  // 第一个密钥用 2FA 确认；已经有密钥时，用旧密钥证明本人。
  if (!passkeys.value.length) addVerifyOpen.value = true
  else addGuardOpen.value = true
}
// Stands in for navigator.credentials.create(): the device prompt, then the key is stored.
function beginRegistration() {
  if (registering.value) return
  registering.value = true
  ElMessage.info(t('passkeyRegistering'))
  setTimeout(() => {
    const passkey = addPasskey(deviceName())
    registering.value = false
    if (!passkey) return ElMessage.warning(t('passkeyAtLimit'))
    ElMessageBox.alert(t('passkeyAddSuccessHint'), t('passkeyAddSuccessTitle'), {
      confirmButtonText: t('passkeyKnowIt'),
    }).catch(() => {})
  }, 800)
}

function startDelete(row) {
  if (passkeys.value.length <= 1) return ElMessage.warning(t('passkeyDeleteLast'))
  pendingDelete.value = row
  deleteGuardOpen.value = true
}
function finishDelete() {
  const row = pendingDelete.value
  pendingDelete.value = null
  if (!row) return
  if (!removePasskey(row.id)) return ElMessage.warning(t('passkeyDeleteLast'))
  ElMessageBox.alert(
    t('passkeyDeleteSuccessHint', { name: row.name }),
    t('passkeyDeleteSuccessTitle'),
    {
      confirmButtonText: t('passkeyKnowIt'),
    },
  ).catch(() => {})
}

function startRename(row) {
  renaming.value = row
  renameName.value = row.name
  renameOpen.value = true
}
function confirmRename() {
  const name = renameName.value.trim()
  if (!renaming.value || !name || name === renaming.value.name) return
  renamePasskey(renaming.value.id, name)
  renameOpen.value = false
  ElMessage.success(t('passkeyRenamed'))
}

// Demo-only reset: unlike 删除, this ignores the "keep one" rule so a walkthrough can start over.
function clearAll() {
  if (!passkeys.value.length) return
  ElMessageBox.confirm(t('passkeyClearAllConfirm'), t('passkeyClearAll'), {
    confirmButtonText: t('apiConfirm'),
    cancelButtonText: t('text183'),
    type: 'warning',
  })
    .then(() => {
      clearPasskeys()
      ElMessage.success(t('passkeyCleared'))
    })
    .catch(() => {})
}

onMounted(() => {
  if (forced && !deviceHasKey.value) startAdd()
  else if (!passkeys.value.length) learnMoreOpen.value = true
})
</script>
<template>
  <div class="user-page passkey-page">
    <SiteHeader active="security" />
    <div class="user-layout">
      <UserSidebar />
      <main class="passkey-main">
        <div class="passkey-breadcrumb">
          <a href="/bge/hk/zh-CN/user/security">{{ $t('text010') }}</a>
          <span>/</span>
          <b>{{ $t('passkeyManageTitle') }}</b>
        </div>
        <section class="passkey-card">
          <div class="passkey-head">
            <div>
              <h1>{{ $t('passkeyTitle') }}</h1>
              <p>
                {{ $t('passkeyDesc') }}
                <a
                  class="passkey-learn"
                  @click="learnMoreOpen = true"
                  >{{ $t('passkeyLearnMore') }}</a
                >
              </p>
            </div>
            <div class="passkey-head-actions">
              <span>{{ $t('passkeyUsed', { count: passkeys.length, max: MAX_PASSKEYS }) }}</span>
              <button
                type="button"
                class="passkey-add"
                :disabled="!canAddPasskey || registering"
                @click="startAdd"
              >
                {{ $t('passkeyAdd') }}
              </button>
              <button
                type="button"
                class="passkey-clear"
                :disabled="!passkeys.length"
                @click="clearAll"
              >
                {{ $t('passkeyClearAll') }}
              </button>
            </div>
          </div>

          <p
            v-if="forced && !deviceHasKey"
            class="passkey-force-note"
          >
            {{ $t('passkeySetupCaption') }}
          </p>
          <ol class="passkey-tips">
            <li>{{ $t('passkeyTip1') }}</li>
            <li>{{ $t('passkeyTip2') }}</li>
            <li>{{ $t('passkeyTip3') }}</li>
          </ol>

          <el-table
            :data="passkeys"
            :header-cell-style="{ background: '#f4f6f9', color: '#697585', fontWeight: '400' }"
            :empty-text="$t('passkeyEmpty')"
          >
            <el-table-column
              prop="name"
              :label="$t('passkeyDeviceName')"
              min-width="160"
            />
            <el-table-column
              prop="createdAt"
              :label="$t('passkeyAddedAt')"
              min-width="180"
            />
            <el-table-column
              :label="$t('passkeyLastUsedAt')"
              min-width="180"
            >
              <template #default="{ row }">{{ row.lastUsed || '—' }}</template>
            </el-table-column>
            <el-table-column
              :label="$t('text065')"
              width="180"
              align="right"
            >
              <template #default="{ row }">
                <button
                  type="button"
                  class="passkey-link"
                  @click="startRename(row)"
                >
                  {{ $t('passkeyRename') }}
                </button>
                <button
                  v-if="passkeys.length > 1"
                  type="button"
                  class="passkey-link passkey-danger"
                  @click="startDelete(row)"
                >
                  {{ $t('passkeyDelete') }}
                </button>
              </template>
            </el-table-column>
          </el-table>

          <button
            v-if="forced && deviceHasKey"
            type="button"
            class="passkey-go"
            @click="go('/bge/hk/zh-CN/user/dashboard')"
          >
            {{ $t('passkeySetupDone') }}
          </button>
        </section>
      </main>
    </div>
    <Footer />

    <!-- 首次绑定：2FA；已有密钥：验证旧密钥；两者都允许回退到验证码。 -->
    <VerifyDialog
      v-model="addVerifyOpen"
      title="passkeyBindTitle"
      @verified="beginRegistration"
    />
    <PasskeyGuard
      v-model="addGuardOpen"
      :fallback="true"
      @approved="beginRegistration"
      @fallback="addVerifyOpen = true"
    />
    <PasskeyGuard
      v-model="deleteGuardOpen"
      :fallback="true"
      @approved="finishDelete"
      @fallback="deleteVerifyOpen = true"
    />
    <VerifyDialog
      v-model="deleteVerifyOpen"
      @verified="finishDelete"
    />

    <!-- 重命名：产品里直接改名，不再二次验证。 -->
    <el-dialog
      :model-value="renameOpen"
      :title="$t('passkeyRenameTitle')"
      width="400px"
      align-center
      @close="renameOpen = false"
    >
      <label class="passkey-rename-field">
        <span>{{ $t('passkeyDeviceName') }}</span>
        <el-input
          v-model="renameName"
          maxlength="20"
          show-word-limit
          :placeholder="$t('passkeyDevicePlaceholder')"
        />
      </label>
      <div class="passkey-dialog-actions">
        <button
          type="button"
          class="passkey-dialog-cancel"
          @click="renameOpen = false"
        >
          {{ $t('text183') }}
        </button>
        <button
          type="button"
          class="passkey-dialog-confirm"
          :disabled="!renameName.trim() || renameName === renaming?.name"
          @click="confirmRename"
        >
          {{ $t('apiConfirm') }}
        </button>
      </div>
    </el-dialog>

    <!-- 了解更多，copy follows the customer-web page. -->
    <el-dialog
      :model-value="learnMoreOpen"
      :title="$t('passkeyIntroTitle')"
      width="700px"
      align-center
      @close="learnMoreOpen = false"
    >
      <div class="passkey-intro">
        <p>
          {{ $t('passkeyIntroBody') }}
          <a
            href="https://fidoalliance.org/fido2/"
            target="_blank"
            rel="noopener"
            >https://fidoalliance.org/fido2/</a
          >
        </p>
        <h4>{{ $t('passkeyPrepTitle') }}</h4>
        <p>{{ $t('passkeyPrepDevices') }}</p>
        <ul>
          <li>{{ $t('passkeyPrepDevice1') }}</li>
          <li>{{ $t('passkeyPrepDevice2') }}</li>
          <li>{{ $t('passkeyPrepDevice3') }}</li>
        </ul>
        <p>{{ $t('passkeyPrepBrowser') }}</p>
        <ul>
          <li>{{ $t('passkeyBrowser1') }}</li>
          <li>{{ $t('passkeyBrowser2') }}</li>
          <li>{{ $t('passkeyBrowser3') }}</li>
        </ul>
        <h4>{{ $t('passkeyFaqTitle') }}</h4>
        <h5>{{ $t('passkeyFaqCountQ') }}</h5>
        <p>{{ $t('passkeyFaqCountA') }}</p>
        <h5>{{ $t('passkeyFaqDeleteQ') }}</h5>
        <p>{{ $t('passkeyFaqDeleteA') }}</p>
        <h5>{{ $t('passkeyFaqAdvantageQ') }}</h5>
        <ul>
          <li>{{ $t('passkeyFaqAdvantage1') }}</li>
          <li>{{ $t('passkeyFaqAdvantage2') }}</li>
        </ul>
      </div>
    </el-dialog>
  </div>
</template>
<style scoped>
.passkey-page {
  background: #f5f5f5;
}
.passkey-main {
  flex: 1;
  min-width: 0;
  padding: 24px;
}
.passkey-breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  color: #9aa3af;
  font-size: 14px;
}
.passkey-breadcrumb a {
  color: #9aa3af;
}
.passkey-breadcrumb a:hover {
  color: #d9a600;
}
.passkey-breadcrumb b {
  color: #303744;
  font-weight: 400;
}
.passkey-card {
  padding: 28px 30px 32px;
  border-radius: 4px;
  background: #fff;
}
.passkey-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 18px;
}
.passkey-head h1 {
  margin: 0;
  color: #1f1f1f;
  font-size: 20px;
  font-weight: 500;
}
.passkey-head p {
  margin: 8px 0 0;
  color: #9fa9bd;
  font-size: 14px;
}
.passkey-learn {
  color: #d9a600;
  cursor: pointer;
}
.passkey-head-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #606266;
  font-size: 14px;
}
.passkey-add {
  height: 38px;
  padding: 0 20px;
  border: 0;
  border-radius: 4px;
  background: #f5ff18;
  color: #111;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.passkey-add:disabled {
  background: #e6ea9b;
  color: #6f7783;
  cursor: default;
}
/* Demo-only reset link, kept next to 添加 so a walkthrough can go back to the empty state. */
.passkey-clear {
  height: 38px;
  padding: 0 16px;
  border: 1px solid #e0b4b4;
  border-radius: 4px;
  background: #fff;
  color: #c0392b;
  font-size: 13px;
  cursor: pointer;
}
.passkey-clear:disabled {
  border-color: #e4e8ee;
  color: #b6bcc6;
  cursor: not-allowed;
}
.passkey-force-note {
  margin: 0 0 12px;
  color: #b98c00;
  font-size: 14px;
  font-weight: 600;
}
/* The three rules stay above the table: binding changes what the account may do. */
.passkey-tips {
  margin: 0 0 18px;
  padding: 14px 18px 14px 38px;
  border: 1px solid #f2d27a;
  border-radius: 6px;
  background: #fffbe9;
  color: #7a5b00;
  font-size: 13px;
  line-height: 1.9;
}
.passkey-link {
  padding: 0;
  margin-left: 14px;
  border: 0;
  background: none;
  color: #d9a600;
  font-size: 13px;
  cursor: pointer;
}
.passkey-danger {
  color: #d9534f;
}
.passkey-go {
  margin-top: 20px;
  height: 40px;
  padding: 0 22px;
  border: 0;
  border-radius: 4px;
  background: #eef0f5;
  color: #171d27;
  font-size: 14px;
  cursor: pointer;
}
.passkey-rename-field span {
  display: block;
  margin-bottom: 8px;
  color: #171d27;
  font-size: 14px;
}
.passkey-dialog-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}
.passkey-dialog-cancel,
.passkey-dialog-confirm {
  width: 120px;
  height: 38px;
  border: 0;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}
.passkey-dialog-cancel {
  background: #eef0f5;
  color: #171d27;
}
.passkey-dialog-confirm {
  background: #f5ff18;
  color: #111;
  font-weight: 600;
}
.passkey-dialog-confirm:disabled {
  background: #e6ea9b;
  color: #6f7783;
  cursor: default;
}
.passkey-intro {
  color: #1f1f1f;
  font-size: 14px;
  line-height: 1.7;
}
.passkey-intro h4 {
  margin: 20px 0 8px;
  font-size: 15px;
}
.passkey-intro h5 {
  margin: 16px 0 6px;
  font-size: 14px;
}
.passkey-intro ul {
  margin: 6px 0;
  padding-left: 20px;
  color: #697585;
}
.passkey-intro p {
  margin: 6px 0;
  color: #697585;
}
.passkey-intro a {
  color: #d9a600;
}
</style>
