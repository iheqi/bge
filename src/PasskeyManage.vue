<script setup>
// 通行密钥管理 is a permanent page under 账户安全, mirroring the customer-web page: a table of bound
// credentials with 重命名/删除, an 添加通行密钥 flow that starts with 2FA on the first key and with
// an existing key afterwards, plus the 了解更多 introduction. The passkey itself is simulated.
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SiteHeader from './SiteHeader.vue'
import UserSidebar from './UserSidebar.vue'
import Footer from './Footer.vue'
import PasskeyGuard from './PasskeyGuard.vue'
import { i18n } from './i18n'
import { go, routeSearch } from './route'
import {
  MAX_PASSKEYS,
  addPasskey,
  canAddPasskey,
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
// 新增和删除都先验证已有通行密钥；无法验证时引导联系管理员走重置流程。
const addGuardOpen = ref(false)
const deleteGuardOpen = ref(false)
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
  // A client without any passkey cannot self-bind here; the face-review link does that.
  if (!passkeys.value.length) return go('/bge/hk/zh-CN/passkey-pending')
  addGuardOpen.value = true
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
            :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: '400' }"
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

    <!-- 新增 / 删除都验证已有密钥；验证不了时去查看重置流程。 -->
    <PasskeyGuard
      v-model="addGuardOpen"
      @approved="beginRegistration"
      @need-bind="go('/bge/hk/zh-CN/passkey-pending')"
    />
    <PasskeyGuard
      v-model="deleteGuardOpen"
      @approved="finishDelete"
      @need-bind="go('/bge/hk/zh-CN/passkey-pending')"
    />

    <!-- 重命名：产品里直接改名，不再二次验证。 -->
    <el-dialog
      :model-value="renameOpen"
      :title="$t('passkeyRenameTitle')"
      width="400px"
      align-center
      class="passkey-rename-dialog"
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
      class="passkey-intro-dialog"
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
  background: #f6f6f6;
}
/* Repo pages/user/security/passkey-manage.vue: white right card (margin 24) with 24px page padding. */
.passkey-main {
  flex: 1;
  min-width: 900px;
  max-width: 1920px;
  margin: 24px;
  padding: 24px;
  min-height: calc(100vh - 64px - 320px - 48px);
  background: #fff;
}
.passkey-breadcrumb {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 24px;
  color: #606266;
  font-size: 14px;
}
.passkey-breadcrumb a {
  color: #606266;
}
.passkey-breadcrumb a:hover {
  color: #dfb200;
}
.passkey-breadcrumb b {
  color: #606266;
  font-weight: 400;
}
.passkey-breadcrumb span {
  color: #c0c4cc;
}
.passkey-card {
  padding: 30px;
  border-radius: 4px;
  background: #fff;
}
.passkey-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 24px;
}
.passkey-head h1 {
  margin: 0;
  color: #1f1f1f;
  font-size: 20px;
  font-weight: 500;
  line-height: 30px;
}
.passkey-head p {
  margin: 8px 0 0;
  color: #9fa9bd;
  font-size: 14px;
}
.passkey-learn {
  color: #dfb200;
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
  height: 40px;
  padding: 0 20px;
  border: 1px solid #ffff38;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.passkey-add:not(:disabled):hover {
  border-color: #ebeb34;
  background: #ebeb34;
}
.passkey-add:disabled {
  border-color: #ffff38;
  background: #ffff38;
  color: #10151f;
  opacity: 0.4;
  cursor: default;
}
/* Demo-only reset link, kept next to 添加 so a walkthrough can go back to the empty state. */
.passkey-clear {
  height: 40px;
  padding: 0 20px;
  border: 1px solid #fbc4c4;
  border-radius: 8px;
  background: #fff;
  color: #d34e47;
  font-size: 14px;
  cursor: pointer;
}
.passkey-clear:disabled {
  border-color: #e4e7ed;
  color: #c0c4cc;
  cursor: not-allowed;
}
.passkey-force-note {
  margin: 0 0 12px;
  color: #dfb200;
  font-size: 14px;
  font-weight: 500;
}
/* Repo .xc-alert-info palette for the demo-only rules box above the table. */
.passkey-tips {
  margin: 0 0 20px;
  padding: 16px 16px 16px 38px;
  border: 0;
  border-radius: 4px;
  background: #f5f7fa;
  color: #606266;
  font-size: 12px;
  line-height: 24px;
}
/* Repo el-table: 12px #606266 header on #f5f7fa, 500-weight #606266 cells, no row rules. */
.passkey-card :deep(.el-table) { --el-table-border-color: transparent; color: #606266; }
.passkey-card :deep(th.el-table__cell) { padding: 8px 0; background: #f5f7fa !important; border-bottom: none; }
.passkey-card :deep(th.el-table__cell .cell) { color: #606266 !important; font-size: 12px; font-weight: 400 !important; }
.passkey-card :deep(td.el-table__cell) { padding: 12px 0; border-bottom: none; color: #606266; font-weight: 500; }
.passkey-card :deep(td.el-table__cell .cell) { color: #606266; }
.passkey-card :deep(.el-table__inner-wrapper::before) { background-color: transparent; }
.passkey-card :deep(.el-table__empty-text) { line-height: 180px; color: #909399; font-size: 14px; font-weight: 400; }
.passkey-link {
  padding: 0;
  margin: 0 16px 0 0;
  border: 0;
  background: none;
  color: #dfb200;
  font-size: 14px;
  cursor: pointer;
}
.passkey-link:hover {
  color: #e5c133;
}
.passkey-danger {
  color: #d34e47;
  margin-right: 0;
}
.passkey-danger:hover {
  color: #e06b65;
}
.passkey-go {
  margin-top: 20px;
  height: 40px;
  padding: 0 20px;
  border: 0;
  border-radius: 8px;
  background: #edeff5;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.passkey-rename-field span {
  display: block;
  margin-bottom: 8px;
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
}
.passkey-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
}
.passkey-dialog-cancel,
.passkey-dialog-confirm {
  min-width: 80px;
  height: 40px;
  padding: 0 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.passkey-dialog-cancel {
  border: 1px solid #dcdfe6;
  background: #fff;
  color: #606266;
}
.passkey-dialog-cancel:hover {
  border-color: #c6e2ff;
  background: #ecf5ff;
  color: #409eff;
}
.passkey-dialog-confirm {
  border: 1px solid #ffff38;
  background: #ffff38;
  color: #10151f;
}
.passkey-dialog-confirm:hover {
  border-color: #ebeb34;
  background: #ebeb34;
}
.passkey-dialog-confirm:disabled {
  border-color: #ffff38;
  background: #ffff38;
  color: #10151f;
  opacity: 0.4;
  cursor: default;
}
.passkey-intro {
  color: #1f1f1f;
  font-size: 14px;
  line-height: 1.6;
}
.passkey-intro h4 {
  margin: 20px 0 8px;
  font-size: 14px;
  font-weight: 500;
}
.passkey-intro h5 {
  margin: 16px 0 8px;
  font-size: 14px;
  font-weight: 400;
}
.passkey-intro ul {
  margin: 6px 0;
  padding-left: 0;
  list-style: none;
  color: #1f1f1f;
}
.passkey-intro p {
  margin: 0 0 16px;
  color: #1f1f1f;
}
.passkey-intro a {
  color: #dfb200;
}
</style>
