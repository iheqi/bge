<script setup>
// API 管理: the client applies for API access here. A brand-new client runs the sandbox flow in
// 申请记录 (questionnaire when required → sandbox key → testing → report → review → production key);
// a client who already holds a key creates the next production key directly. Production keys are
// listed underneath and never offer a create button of their own.
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { QuestionFilled } from '@element-plus/icons-vue'
import { i18n } from './i18n'
import { currentAccount, useAccountState } from './demoAccounts'
import PasskeyGuard from './PasskeyGuard.vue'
import { go } from './route'
import { buildStatementPdf, downloadBlob } from './pdf'

const t = (key, params) => i18n.global.t(key, params)
const production = useAccountState('api-production-keys', currentAccount.value.apiKeys)
const applications = useAccountState('api-applications', currentAccount.value.apiApplications ?? [])
const questionnaireRequired = computed(() => Boolean(currentAccount.value.apiQuestionnaire))
// Keys only ever show once in the demo, so the storage keeps the masked form on the seeded rows.
const API_KEY_LIMIT = 10
const SANDBOX_URL = 'https://api-sandbox.bg.exchange/hk'

const authNames = { readonly: 'apiRead', trade: 'apiTrade', withdraw: 'text309' }
const authText = (row) => (row.authorities ?? []).map((a) => t(authNames[a])).join('+')
const maskKey = (apiKey) => `${apiKey.slice(0, 8)}****${apiKey.slice(-4)}`
const riskText = (row) => (row.risk ?? []).map((key) => t(key)).join('、')
const stateKeys = { valid: 'apiActive', expired: 'statusExpired', revoked: 'apiStateRevoked' }
const stateKey = (row) => stateKeys[row.state] ?? 'apiInvalid'

// 申请单 goes through these states; a rejected or timed-out application is terminal and the client
// has to start a new one.
const APP_STATE = {
  creating: 'apiStateCreating',
  testing: 'apiStateTesting',
  generating: 'apiStateGenerating',
  report: 'apiStateReport',
  review: 'apiStateReview',
  effective: 'apiStateEffective',
  rejected: 'apiStateRejected',
  expired: 'apiStateExpired',
}
const appStateText = (app) => t(APP_STATE[app.status] ?? 'apiInvalid')
const appTip = (app) => {
  if (app.status === 'creating') return t('apiCreatingTip')
  if (app.status === 'generating') return t('apiGeneratingTip')
  if (app.status === 'expired') return t('apiExpiredTip')
  if (app.status === 'rejected') return t(app.reasonKey ?? 'apiReasonRejected')
  return ''
}

// Every API operation runs behind the passkey gate; this page only keeps what to run afterwards.
const guardOpen = ref(false)
let pendingAction = null
function requirePasskey(action) {
  pendingAction = action
  guardOpen.value = true
}
function runPending() {
  const action = pendingAction
  pendingAction = null
  action?.()
}
function goBindPasskey() {
  go('/bge/hk/zh-CN/passkey-pending')
}

const formOpen = ref(false)
const formMode = ref('apply') // apply | edit | prod
const formRef = ref()
const editId = ref(null)
const approvedApp = ref(null)
const form = reactive({
  remarks: '',
  ipAddresses: '',
  authorities: ['readonly'],
  purpose: [],
  experience: '',
  volume: '',
})
const rules = {
  remarks: [
    {
      validator: (_, value, done) =>
        done(value.trim() ? undefined : new Error(t('apiRemarkRequired'))),
      trigger: 'blur',
    },
  ],
  ipAddresses: [
    { required: true, message: t('apiIpRequired'), trigger: ['blur', 'change'] },
    {
      validator: (_, value, done) => {
        const ips = String(value ?? '')
          .split(/[,\n]/)
          .map((s) => s.trim())
          .filter(Boolean)
        // Binding at least one IP is mandatory; up to 10 are allowed.
        if (!ips.length) return done(new Error(t('apiIpRequired')))
        const valid = ips.every(
          (ip) =>
            /^(\d{1,3}\.){3}\d{1,3}$/.test(ip) && ip.split('.').every((n) => Number(n) <= 255),
        )
        done(
          !valid
            ? new Error(t('apiIpInvalid'))
            : ips.length > 10
              ? new Error(t('apiIpLimit'))
              : undefined,
        )
      },
      trigger: 'blur',
    },
  ],
}
function showForm() {
  nextTick(() =>
    document
      .querySelector('.api-form-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  )
}
function resetForm() {
  editId.value = null
  approvedApp.value = null
  Object.assign(form, {
    remarks: '',
    ipAddresses: '',
    authorities: ['readonly'],
    purpose: [],
    experience: '',
    volume: '',
  })
  formRef.value?.clearValidate()
}
function openApply() {
  requirePasskey(() => {
    resetForm()
    formMode.value = 'apply'
    formOpen.value = true
    showForm()
  })
}
function openEdit(row) {
  requirePasskey(() => {
    editId.value = row.id
    approvedApp.value = null
    formMode.value = 'edit'
    Object.assign(form, {
      remarks: row.remarks ?? '',
      ipAddresses: row.ipAddresses ?? '',
      authorities: [...(row.authorities ?? ['readonly'])],
      purpose: [],
      experience: '',
      volume: '',
    })
    formRef.value?.clearValidate()
    formOpen.value = true
    showForm()
  })
}
function openCreateProd(app) {
  requirePasskey(() => {
    editId.value = null
    approvedApp.value = app
    formMode.value = 'prod'
    Object.assign(form, {
      remarks: app.remarks ?? '',
      ipAddresses: app.ipAddresses ?? '',
      authorities: [...(app.authorities ?? ['readonly'])],
      purpose: [],
      experience: '',
      volume: '',
    })
    formRef.value?.clearValidate()
    formOpen.value = true
    showForm()
  })
}
function reapply(app) {
  requirePasskey(() => {
    editId.value = null
    approvedApp.value = null
    formMode.value = 'apply'
    Object.assign(form, {
      remarks: app.remarks ?? '',
      ipAddresses: app.ipAddresses ?? '',
      authorities: [...(app.authorities ?? ['readonly'])],
      purpose: [],
      experience: '',
      volume: '',
    })
    formRef.value?.clearValidate()
    formOpen.value = true
    showForm()
    ElMessage.success(t('apiReapplyDone'))
  })
}

// One-time secret dialog. The demo stores only the masked key; the dialog is the only place the
// full Key and Secret appear.
const secretInfo = ref(null)
const savedConfirm = ref(false)
function openSecret(info) {
  secretInfo.value = info
  savedConfirm.value = false
}
function closeSecret() {
  if (!savedConfirm.value) return ElMessage.warning(t('apiMustSave'))
  secretInfo.value = null
}
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value)
    ElMessage.success(t('apiCopied'))
  } catch {
    ElMessage.error(t('apiCopyFailed'))
  }
}

const now = () => new Date().toLocaleString('sv-SE').slice(0, 19)
const randomKey = () => `dccb2137${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}8fee`
const randomSecret = () => `demo_secret_${crypto.randomUUID()}`
const sandboxExpiry = () => {
  const date = new Date()
  date.setDate(date.getDate() + 90)
  return date.toLocaleDateString('sv-SE')
}
function makeKey(values) {
  const stamp = now()
  return {
    ...values,
    id: crypto.randomUUID(),
    state: 'valid',
    createdDate: stamp,
    updatedDate: stamp,
    apiKey: randomKey(),
    secret: randomSecret(),
    risk: [],
  }
}
function createProduction(values) {
  const row = makeKey(values)
  production.value = [row, ...production.value]
  openSecret({ titleKey: 'apiSaveSecretTitle', apiKey: row.apiKey, secret: row.secret })
  ElMessage.success(t('apiProdCreated'))
  return row
}
function scheduleAdvance(id, status, delay = 2600) {
  setTimeout(() => {
    const app = applications.value.find((item) => item.id === id)
    if (!app || app.pinned) return
    if (app.status !== 'creating' && app.status !== 'generating') return
    app.status = status
    applications.value = [...applications.value]
  }, delay)
}
// Permissions applied for before do not need testing again; only the new ones go into 需测试权限.
function testAuthoritiesFor(authorities) {
  const applied = new Set(applications.value.flatMap((app) => app.authorities ?? []))
  return authorities.filter((authority) => !applied.has(authority))
}
function submitApplication(values) {
  const app = {
    id: `APP-${Date.now()}`,
    applicant: currentAccount.value.uid,
    remark: values.remarks,
    ipAddresses: values.ipAddresses,
    authorities: [...values.authorities],
    testAuthorities: testAuthoritiesFor(values.authorities),
    status: 'creating',
    createdDate: now(),
    questionnaire: {
      purpose: [...form.purpose],
      experience: form.experience,
      volume: form.volume,
    },
  }
  const apiKey = randomKey()
  const secret = randomSecret()
  app.sandboxKey = maskKey(apiKey)
  app.sandboxExpires = sandboxExpiry()
  applications.value = [app, ...applications.value]
  openSecret({
    titleKey: 'apiSandboxTitle',
    apiKey,
    secret,
    sandbox: { address: SANDBOX_URL, expires: app.sandboxExpires },
  })
  ElMessage.success(t('apiApplySubmitted'))
  scheduleAdvance(app.id, 'testing')
}

async function save() {
  if (!(await formRef.value.validate().catch(() => false))) return
  if (
    questionnaireRequired.value &&
    formMode.value === 'apply' &&
    (!form.purpose.length || !form.experience || !form.volume)
  )
    return ElMessage.warning(t('apiQuestionnaireRequired'))
  const values = {
    remarks: form.remarks.trim(),
    ipAddresses: form.ipAddresses
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(','),
    authorities: [...form.authorities],
  }
  if (formMode.value === 'edit') {
    const row = production.value.find((item) => item.id === editId.value)
    if (row) Object.assign(row, values, { updatedDate: now() })
    production.value = [...production.value]
    formOpen.value = false
    resetForm()
    ElMessage.success(t('apiUpdated'))
    return
  }
  if (formMode.value === 'prod') {
    if (production.value.length >= API_KEY_LIMIT) return ElMessage.warning(t('apiLimit'))
    const row = createProduction(values)
    const app = approvedApp.value
    if (app) {
      app.keyCreated = true
      app.keyId = row.id
      applications.value = [...applications.value]
    }
    formOpen.value = false
    resetForm()
    return
  }
  // 存量客户 already hold a key, so their next application is created directly; first-time
  // clients go through the sandbox and land in 申请记录.
  if (production.value.length) {
    if (production.value.length >= API_KEY_LIMIT) return ElMessage.warning(t('apiLimit'))
    createProduction(values)
  } else {
    submitApplication(values)
  }
  formOpen.value = false
  resetForm()
}

function confirmTest(app) {
  requirePasskey(() => {
    app.status = 'generating'
    applications.value = [...applications.value]
    ElMessage.success(t('apiGenTestReportDone'))
    scheduleAdvance(app.id, 'report')
  })
}
function mockApprove(app) {
  requirePasskey(() => {
    app.status = 'effective'
    applications.value = [...applications.value]
    ElMessage.success(t('apiApprovedTip'))
  })
}
function mockReject(app) {
  requirePasskey(() => {
    app.status = 'rejected'
    app.reasonKey = 'apiReasonRejected'
    applications.value = [...applications.value]
    ElMessage.success(t('apiMockRejected'))
  })
}

// 签署报告: report summary, signature pad, then the application moves to review.
const signOpen = ref(false)
const signApp = ref(null)
const signer = ref('')
const signed = ref(false)
const signCanvas = ref()
let drawing = false
function openSign(app) {
  requirePasskey(() => {
    signApp.value = app
    signer.value = ''
    signed.value = false
    signOpen.value = true
    nextTick(clearSign)
  })
}
function canvasPoint(event) {
  const rect = signCanvas.value.getBoundingClientRect()
  return {
    x: ((event.clientX - rect.left) / rect.width) * signCanvas.value.width,
    y: ((event.clientY - rect.top) / rect.height) * signCanvas.value.height,
  }
}
function startDraw(event) {
  if (!signCanvas.value) return
  drawing = true
  const ctx = signCanvas.value.getContext('2d')
  const { x, y } = canvasPoint(event)
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + 0.5, y + 0.5)
  ctx.strokeStyle = '#171d27'
  ctx.lineWidth = 2
  ctx.stroke()
  signed.value = true
}
function draw(event) {
  if (!drawing || !signCanvas.value) return
  const ctx = signCanvas.value.getContext('2d')
  const { x, y } = canvasPoint(event)
  ctx.lineTo(x, y)
  ctx.strokeStyle = '#171d27'
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.stroke()
}
function endDraw() {
  drawing = false
}
function clearSign() {
  const canvas = signCanvas.value
  if (!canvas) return
  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
  signed.value = false
}
function downloadReport(app) {
  if (!app?.id) return
  const blob = buildStatementPdf({
    title: 'BGE API Test Report',
    subtitle: `Application ${app.id}`,
    meta: [
      ['Applicant', String(app.applicant)],
      ['Permissions', (app.authorities ?? []).join(', ')],
      ['Sandbox key', app.sandboxKey ?? '-'],
      ['Result', '37 / 37 passed'],
    ],
    table: {
      head: ['Item', 'Result'],
      rows: [
        ['Pass', '37'],
        ['Fail', '0'],
        ['Skip', '0'],
      ],
    },
    note: 'Generated by the BGE demo. Figures are simulated.',
  })
  downloadBlob(blob, `api-test-report-${app.id}.pdf`)
}
function submitSign() {
  if (!signer.value.trim()) return ElMessage.warning(t('apiSignerRequired'))
  if (!signed.value) return ElMessage.warning(t('apiSignatureRequired'))
  if (signApp.value) {
    signApp.value.status = 'review'
    signApp.value.signer = signer.value.trim()
    applications.value = [...applications.value]
  }
  signOpen.value = false
  ElMessage.success(t('apiSignDone'))
}

// Production key actions.
const detail = ref(null)
function view(row) {
  requirePasskey(() => {
    detail.value = row
  })
}
function remove(row) {
  requirePasskey(async () => {
    try {
      await ElMessageBox.confirm(t('apiDeleteConfirm'), t('apiDeleteTitle'), {
        confirmButtonText: t('apiConfirm'),
        cancelButtonText: t('text183'),
        type: 'warning',
      })
    } catch {
      return
    }
    production.value = production.value.filter((item) => item.id !== row.id)
    ElMessage.success(t('apiDeleted'))
  })
}

// The interface list the console groups by scenario: what a key is allowed to do reads better
// against the endpoints it opens than as the bare word 读取 or 交易.
const API_GROUPS = [
  [
    'apiGroupMarket',
    null,
    [
      ['GET /v1/currencies', 'apiEpCurrencies'],
      ['GET /v1/currencies/{currency}', 'apiEpCurrency'],
      ['GET /v1/products', 'apiEpProducts'],
      ['GET /v1/products/{product}', 'apiEpProduct'],
      ['GET /public/v1/products/{pair}/orderbook', 'apiEpOrderbook'],
      ['GET /public/v1/products/{pair}/ticker', 'apiEpTicker'],
      ['GET /public/v1/products/{pair}/trades', 'apiEpTrades'],
      ['GET /public/v1/products/{pair}/candles', 'apiEpCandles'],
    ],
  ],
  [
    'apiGroupAccount',
    'readonly',
    [
      ['GET /v1/accounts', 'apiEpAccounts'],
      ['GET /v1/accounts/{currency}', 'apiEpAccount'],
    ],
  ],
  [
    'apiGroupOrder',
    'readonly',
    [
      ['GET /v1/orders', 'apiEpOrders'],
      ['GET /v1/orders/{order_id}', 'apiEpOrder'],
      ['GET /v1/orders/single/{client_oid}', 'apiEpOrderByClientId'],
      ['GET /v1/fills', 'apiEpFills'],
    ],
  ],
  [
    'apiGroupTrade',
    'trade',
    [
      ['POST /v1/orders', 'apiEpCreateOrder'],
      ['DELETE /v1/orders/{order_id}', 'apiEpCancelOrder'],
      ['DELETE /v1/orders/single/{client_oid}', 'apiEpCancelByClientId'],
      ['DELETE /v1/orders', 'apiEpCancelAll'],
    ],
  ],
  [
    'apiGroupTransfer',
    'withdraw',
    [
      ['POST /v1/deposits/account', 'apiEpFundingIn'],
      ['POST /v1/withdrawals/account', 'apiEpFundingOut'],
    ],
  ],
]
const permitTree = computed(() =>
  API_GROUPS.map(([groupKey, perm, endpoints]) => ({
    id: groupKey,
    label: t(groupKey),
    perm,
    children: endpoints.map(([path, labelKey]) => ({
      id: `${groupKey}:${path}`,
      label: t(labelKey),
      path,
      perm,
    })),
  })),
)
const permitExpanded = API_GROUPS.map(([groupKey]) => groupKey)
const permitChecked = computed(() =>
  permitTree.value
    .filter((group) => !group.perm || (detail.value?.authorities ?? []).includes(group.perm))
    .flatMap((group) => group.children.map((child) => child.id)),
)

onMounted(() => {
  // The demo advances the two system-side states on its own: the sandbox email going out and the
  // report finishing. Real builds would push these from the backend.
  applications.value.forEach((app) => {
    // Pinned rows are the state showcase for the demo account; they keep the state they seeded.
    if (app.pinned) return
    if (app.status === 'creating') scheduleAdvance(app.id, 'testing')
    if (app.status === 'generating') scheduleAdvance(app.id, 'report')
  })
})
</script>
<template>
  <section class="api-record api-key-records">
    <div class="api-head">
      <h2 class="api-bar-title">{{ $t('apiCreateTitle') }}</h2>
      <div class="api-head-actions">
        <button
          type="button"
          class="api-apply"
          @click="openApply"
        >
          {{ $t('apiApplyBtn') }}
        </button>
      </div>
    </div>

    <section class="api-flow">
      <b>{{ $t('apiFlowTitle') }}</b>
      <p>{{ $t('apiFlowHint') }}</p>
    </section>

    <!-- 申请 / 编辑生产密钥 form stays outside the tables, with the 说明 column beside it. -->
    <section
      v-if="formOpen"
      class="api-columns api-form-section"
    >
      <div
        v-if="questionnaireRequired && formMode === 'apply'"
        class="api-steps"
      >
        <span class="active">1 {{ $t('apiStepQuestionnaire') }}</span>
        <em>→</em><span>2 {{ $t('apiStepReview') }}</span> <em>→</em
        ><span>3 {{ $t('apiStepCreate') }}</span>
      </div>
      <el-form
        ref="formRef"
        class="api-form"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="save"
      >
        <template v-if="questionnaireRequired && formMode === 'apply'">
          <p class="api-q">{{ $t('apiPurposeLabel') }}</p>
          <el-checkbox-group v-model="form.purpose">
            <el-checkbox value="trade">{{ $t('apiPurposeTrade') }}</el-checkbox>
            <el-checkbox value="market">{{ $t('apiPurposeMarket') }}</el-checkbox>
          </el-checkbox-group>
          <p class="api-q">{{ $t('apiExperienceLabel') }}</p>
          <el-radio-group v-model="form.experience">
            <el-radio value="none">{{ $t('apiExpNone') }}</el-radio>
            <el-radio value="0-2">{{ $t('apiExp02') }}</el-radio>
            <el-radio value="2-5">{{ $t('apiExp25') }}</el-radio>
            <el-radio value="5+">{{ $t('apiExp5') }}</el-radio>
          </el-radio-group>
          <p class="api-q">{{ $t('apiVolumeLabel') }}</p>
          <el-radio-group v-model="form.volume">
            <el-radio value="v1">{{ $t('apiVol1') }}</el-radio>
            <el-radio value="v2">{{ $t('apiVol2') }}</el-radio>
            <el-radio value="v3">{{ $t('apiVol3') }}</el-radio>
            <el-radio value="v4">{{ $t('apiVol4') }}</el-radio>
          </el-radio-group>
        </template>
        <el-form-item
          :label="$t('apiRemark')"
          prop="remarks"
          required
        >
          <el-input
            v-model="form.remarks"
            :placeholder="$t('apiRemarkPlaceholder')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('apiBindIp')"
          prop="ipAddresses"
          required
        >
          <el-input
            v-model="form.ipAddresses"
            type="textarea"
            :rows="2"
            :placeholder="$t('apiBindIpPlaceholder')"
          />
        </el-form-item>
        <el-form-item :label="$t('apiPermissions')">
          <el-checkbox-group v-model="form.authorities">
            <el-checkbox
              value="readonly"
              disabled
              >{{ $t('apiRead') }}</el-checkbox
            ><el-checkbox value="trade">{{ $t('apiTrade') }}</el-checkbox
            ><el-checkbox value="withdraw">{{ $t('text309') }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <p
          v-if="formMode === 'prod'"
          class="api-scope-hint"
        >
          {{ $t('apiProdLocked') }}
        </p>
        <button
          class="api-submit"
          type="submit"
        >
          {{
            formMode === 'edit'
              ? $t('apiModify')
              : formMode === 'prod'
                ? $t('apiCreateProd')
                : $t('apiSignSubmit')
          }}
        </button>
        <button
          type="button"
          class="api-cancel-form"
          @click="formOpen = false"
        >
          {{ $t('text183') }}
        </button>
      </el-form>
      <div class="api-notes">
        <h3>{{ $t('text053') }}</h3>
        <div class="api-notes-box">
          <p>{{ $t('text054') }}</p>
          <p>{{ $t('text055') }}</p>
          <p>{{ $t('text056') }}</p>
          <p>{{ $t('text057') }}</p>
          <p>
            {{ $t('text058') }}<a>{{ $t('text059') }}</a>
          </p>
        </div>
      </div>
    </section>

    <h2 class="api-bar-title api-record-title">{{ $t('apiApplicationTitle') }}</h2>
    <el-table
      :data="applications"
      :header-cell-style="{ background: '#f8f9fb', color: '#6d7585', fontWeight: '400' }"
      :empty-text="$t('text066')"
    >
      <el-table-column
        prop="applicant"
        :label="$t('apiApplicant')"
        min-width="130"
      />
      <el-table-column
        prop="remark"
        :label="$t('apiRemarkColumn')"
        min-width="150"
      />
      <el-table-column
        :label="$t('apiApplyPerms')"
        min-width="150"
      >
        <template #default="{ row }">{{ authText(row) }}</template>
      </el-table-column>
      <el-table-column min-width="170">
        <template #header>
          <span class="api-th-help">
            {{ $t('apiTestPerms') }}
            <el-tooltip
              :content="$t('apiTestPermsTip')"
              placement="top"
            >
              <el-icon><QuestionFilled /></el-icon>
            </el-tooltip>
          </span>
        </template>
        <template #default="{ row }">
          {{
            (row.testAuthorities ?? []).length
              ? authText({ authorities: row.testAuthorities })
              : '—'
          }}
        </template>
      </el-table-column>
      <el-table-column
        prop="createdDate"
        :label="$t('apiApplyTime')"
        min-width="170"
      />
      <el-table-column
        :label="$t('text063')"
        min-width="150"
      >
        <template #default="{ row }">
          <el-tooltip
            :content="appTip(row)"
            placement="top"
            :disabled="!appTip(row)"
          >
            <em :class="'api-state api-state-' + row.status">{{ appStateText(row) }}</em>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('text065')"
        width="220"
        fixed="right"
      >
        <template #default="{ row }">
          <el-button
            v-if="row.status === 'testing'"
            link
            class="api-action"
            @click="confirmTest(row)"
            >{{ $t('apiGenTestReport') }}</el-button
          >
          <el-button
            v-else-if="row.status === 'report'"
            link
            class="api-action"
            @click="openSign(row)"
            >{{ $t('apiSignReport') }}</el-button
          >
          <template v-else-if="row.status === 'review'">
            <el-button
              link
              class="api-action"
              @click="mockApprove(row)"
              >{{ $t('apiMockApprove') }}</el-button
            ><el-button
              link
              class="api-action api-danger"
              @click="mockReject(row)"
              >{{ $t('apiMockReject') }}</el-button
            >
          </template>
          <el-button
            v-else-if="row.status === 'effective' && !row.keyCreated"
            link
            class="api-action"
            @click="openCreateProd(row)"
            >{{ $t('apiCreateProd') }}</el-button
          >
          <el-button
            v-else-if="row.status === 'rejected' || row.status === 'expired'"
            link
            class="api-action"
            @click="reapply(row)"
            >{{ $t('apiReapply') }}</el-button
          >
          <span
            v-else
            class="api-muted"
            >—</span
          >
        </template>
      </el-table-column>
    </el-table>

    <h2 class="api-bar-title api-record-title">{{ $t('apiProductionTitle') }}</h2>
    <el-table
      :data="production"
      row-key="id"
      :header-cell-style="{ background: '#f8f9fb', color: '#6d7585', fontWeight: '400' }"
      :empty-text="$t('text066')"
    >
      <el-table-column
        prop="remarks"
        :label="$t('apiRemarkColumn')"
        min-width="140"
      />
      <el-table-column
        :label="$t('apiKeyColumn')"
        min-width="210"
      >
        <template #default="{ row }"
          ><span class="api-masked-key">{{ maskKey(row.apiKey) }}</span></template
        >
      </el-table-column>
      <el-table-column
        :label="$t('apiIpBinding')"
        min-width="170"
      >
        <template #default="{ row }">{{ row.ipAddresses || $t('apiIpUnbound') }}</template>
      </el-table-column>
      <el-table-column
        :label="$t('apiPermissions')"
        min-width="140"
      >
        <template #default="{ row }">{{ authText(row) }}</template>
      </el-table-column>
      <el-table-column
        :label="$t('text063')"
        min-width="110"
      >
        <template #default="{ row }">
          <em :class="'api-state api-state-' + (row.state ?? 'valid')">{{ $t(stateKey(row)) }}</em>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('apiRisk')"
        min-width="160"
      >
        <template #default="{ row }">{{ (row.risk ?? []).length ? riskText(row) : '—' }}</template>
      </el-table-column>
      <el-table-column
        prop="createdDate"
        :label="$t('text064')"
        min-width="170"
      />
      <el-table-column
        :label="$t('text065')"
        width="230"
        fixed="right"
      >
        <template #default="{ row }">
          <el-button
            link
            class="api-action"
            @click="view(row)"
            >{{ $t('apiView') }}</el-button
          ><el-button
            link
            class="api-action"
            @click="openEdit(row)"
            >{{ $t('apiEdit') }}</el-button
          ><el-button
            link
            class="api-action api-danger"
            @click="remove(row)"
            >{{ $t('text182') }}</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <PasskeyGuard
      v-model="guardOpen"
      @approved="runPending"
      @need-bind="goBindPasskey"
    />

    <!-- Key and Secret appear once; the dialog cannot close until the client confirms saving. -->
    <el-dialog
      :model-value="!!secretInfo"
      :title="$t(secretInfo?.titleKey ?? 'apiSaveSecretTitle')"
      width="560px"
      align-center
      :close-on-click-modal="false"
      :show-close="false"
    >
      <p class="api-secret-warning">{{ $t('apiSaveSecretHint') }}</p>
      <div
        v-if="secretInfo?.sandbox"
        class="api-secret-row"
      >
        <span>{{ $t('apiSandboxAddress') }}</span>
        <b>{{ secretInfo.sandbox.address }}</b>
      </div>
      <div
        v-if="secretInfo?.sandbox"
        class="api-secret-row"
      >
        <span>{{ $t('apiSandboxExpiry') }}</span>
        <b>{{ secretInfo.sandbox.expires }}</b>
      </div>
      <div class="api-secret-row">
        <span>{{ $t('apiKeyColumn') }}</span>
        <b class="api-masked-key">{{ secretInfo?.apiKey }}</b>
        <button
          type="button"
          class="api-copy"
          @click="copy(secretInfo?.apiKey)"
        >
          {{ $t('apiCopied') }}
        </button>
      </div>
      <div class="api-secret-row">
        <span>{{ $t('apiSecret') }}</span>
        <b class="api-masked-key">{{ secretInfo?.secret }}</b>
        <button
          type="button"
          class="api-copy"
          @click="copy(secretInfo?.secret)"
        >
          {{ $t('apiCopied') }}
        </button>
      </div>
      <el-checkbox
        v-model="savedConfirm"
        class="api-saved"
        >{{ $t('apiSavedConfirm') }}</el-checkbox
      >
      <div class="api-dialog-actions">
        <button
          type="button"
          class="api-dialog-confirm"
          @click="closeSecret"
        >
          {{ $t('apiConfirm') }}
        </button>
      </div>
    </el-dialog>

    <!-- 签署测试报告 -->
    <el-dialog
      v-model="signOpen"
      :title="$t('apiSignTitle')"
      width="620px"
      align-center
    >
      <p class="key-detail-title">{{ $t('apiReportTitle') }}</p>
      <dl class="api-report-meta">
        <dt>{{ $t('apiApplicant') }}</dt>
        <dd>{{ signApp?.applicant }}</dd>
        <dt>{{ $t('apiPermissions') }}</dt>
        <dd>{{ authText(signApp ?? {}) }}</dd>
        <dt>{{ $t('apiKeyColumn') }}</dt>
        <dd>{{ signApp?.sandboxKey ?? '—' }}</dd>
        <dt>{{ $t('apiReportResult') }}</dt>
        <dd>{{ $t('apiReportResult') }}</dd>
      </dl>
      <button
        type="button"
        class="api-download"
        @click="downloadReport(signApp)"
      >
        {{ $t('apiDownloadReport') }}
      </button>
      <p class="api-q">{{ $t('apiSignerName') }}</p>
      <el-input
        v-model="signer"
        maxlength="32"
        :placeholder="$t('apiSignerName')"
      />
      <p class="api-q">{{ $t('apiSignHint') }}</p>
      <canvas
        ref="signCanvas"
        class="api-sign-canvas"
        width="540"
        height="150"
        @pointerdown="startDraw"
        @pointermove="draw"
        @pointerup="endDraw"
        @pointerleave="endDraw"
      />
      <button
        type="button"
        class="api-clear-sign"
        @click="clearSign"
      >
        {{ $t('apiClearSign') }}
      </button>
      <div class="api-dialog-actions">
        <button
          type="button"
          class="api-dialog-cancel"
          @click="signOpen = false"
        >
          {{ $t('text183') }}
        </button>
        <button
          type="button"
          class="api-dialog-confirm"
          @click="submitSign"
        >
          {{ $t('apiSignSubmit') }}
        </button>
      </div>
    </el-dialog>

    <!-- 生产密钥详情：the warning says the key cannot be recovered. -->
    <el-dialog
      :model-value="!!detail"
      :title="$t('apiViewTitle')"
      width="760px"
      center
      @close="detail = null"
    >
      <div
        v-if="detail"
        class="api-detail"
      >
        <p class="api-prod-warning">{{ $t('apiProdWarning') }}</p>
        <h4 class="key-detail-title">{{ $t('apiDetailBasic') }}</h4>
        <el-descriptions
          class="key-detail-basic"
          :column="2"
          border
        >
          <el-descriptions-item :label="$t('apiRemarkColumn')">
            {{ detail.remarks }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('text063')">
            <em :class="'api-state api-state-' + (detail.state ?? 'valid')">{{
              $t(stateKey(detail))
            }}</em>
          </el-descriptions-item>
          <el-descriptions-item
            :label="$t('apiKeyColumn')"
            :span="2"
          >
            <span class="api-masked-key">{{ maskKey(detail.apiKey) }}</span>
            <span class="key-detail-note">{{ $t('apiSecretNote') }}</span>
          </el-descriptions-item>
          <el-descriptions-item :label="$t('apiPermissions')">
            {{ authText(detail) }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('apiIpBinding')">
            {{ detail.ipAddresses || $t('apiIpUnbound') }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('text064')">
            {{ detail.createdDate }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('apiLastUpdated')">
            {{ detail.updatedDate || '—' }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('apiExpiry')">
            {{ $t(detail.ipAddresses ? 'apiExpiryBound' : 'apiExpiryUnbound') }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('apiKeyCount')">
            {{ production.length }} / {{ API_KEY_LIMIT }}
          </el-descriptions-item>
          <el-descriptions-item
            :label="$t('apiRisk')"
            :span="2"
          >
            {{ (detail.risk ?? []).length ? riskText(detail) : '—' }}
          </el-descriptions-item>
        </el-descriptions>

        <h4 class="key-detail-title">{{ $t('apiDetailPerms') }}</h4>
        <p class="key-detail-caption">{{ $t('apiPermCaption') }}</p>
        <el-tree
          :key="detail.id"
          class="api-tree"
          :data="permitTree"
          node-key="id"
          show-checkbox
          :default-expanded-keys="permitExpanded"
          :default-checked-keys="permitChecked"
          :props="{ disabled: () => true }"
        >
          <template #default="{ data }">
            <span class="api-tree-node">
              <span class="api-tree-label">{{ data.label }}</span>
              <span
                v-if="data.path"
                class="api-tree-path"
                >{{ data.path }}</span
              >
              <span
                v-if="!data.perm"
                class="api-tree-tag api-tree-tag-public"
                >{{ $t('apiPermPublic') }}</span
              >
            </span>
          </template>
        </el-tree>
      </div>
    </el-dialog>
  </section>
</template>
<style scoped>
.api-key-records {
  --el-color-primary: #ffd633;
}
.api-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}
.api-bar-title {
  display: flex;
  align-items: center;
  margin: 0;
  color: #10151f;
  font-size: 22px;
  font-weight: 600;
  line-height: 30px;
}
.api-bar-title::before {
  content: '';
  flex: 0 0 auto;
  width: 8px;
  height: 20px;
  margin-right: 12px;
  border-radius: 4px;
  background: #ffd633;
}
.api-head-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}
.api-doc-link {
  color: #dfb200;
  text-decoration: none;
  font-size: 14px;
  cursor: pointer;
}
.api-doc-link:hover {
  color: #ffd633;
}
.api-apply {
  height: 40px;
  padding: 0 24px;
  border: 0;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.api-apply:hover {
  background: #ebeb34;
}
/* The pipeline is the first thing a client reads: what happens after the application. */
.api-flow {
  margin: 0 0 8px;
  padding: 14px 18px;
  border-radius: 4px;
  background: #f5f7fa;
}
.api-flow b {
  color: #10151f;
  font-size: 14px;
}
.api-flow p {
  margin: 6px 0 0;
  color: #6d7585;
  font-size: 13px;
  line-height: 1.8;
}
.api-record-title {
  margin: 0;
  padding: 30px 0;
}
.api-key-records :deep(.el-table) {
  font-size: 14px;
}
.api-key-records :deep(.el-table th.el-table__cell) {
  padding: 8px 0;
  background: #f8f9fb;
}
.api-key-records :deep(.el-table th.el-table__cell .cell) {
  color: #6d7585;
  font-size: 12px;
  font-weight: 400;
}
.api-key-records :deep(.el-table__cell) {
  padding: 14px 0;
}
.api-key-records :deep(.el-table td.el-table__cell .cell) {
  color: #6d7585;
}
.api-masked-key {
  color: #10151f;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.api-muted {
  color: #9fa9bd;
}
/* 状态 chips; the application states and the production-key states share the shape. */
.api-state {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 4px;
  font-size: 13px;
  font-style: normal;
}
.api-state-valid,
.api-state-effective {
  background: rgba(0, 145, 102, 0.1);
  color: #009166;
}
.api-state-testing {
  background: rgba(255, 214, 51, 0.16);
  color: #dfb200;
}
.api-state-report {
  background: #fff1e6;
  color: #c26b00;
}
.api-state-review {
  background: #e8f1ff;
  color: #2f6fd0;
}
.api-state-rejected {
  background: rgba(211, 78, 71, 0.1);
  color: #d34e47;
}
.api-state-creating,
.api-state-generating,
.api-state-expired,
.api-state-revoked {
  background: #f5f7fa;
  color: #9fa9bd;
}
.api-action {
  color: #dfb200;
  font-size: 14px;
  padding: 0;
}
.api-action + .api-action {
  margin-left: 12px;
}
.api-action:hover {
  color: #ffd633;
}
.api-danger {
  color: #d34e47;
}
.api-danger:hover {
  color: #d34e47;
}
/* Dialogs */
.api-steps {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  color: #9fa9bd;
  font-size: 13px;
}
.api-steps span.active {
  color: #dfb200;
  font-weight: 600;
}
.api-q {
  margin: 18px 0 10px;
  color: #10151f;
  font-size: 14px;
  font-weight: 600;
}
.api-key-records :deep(.el-checkbox),
.api-key-records :deep(.el-radio) {
  margin-right: 24px;
  color: #606266;
}
.api-key-records :deep(.el-checkbox__input.is-checked .el-checkbox__inner),
.api-key-records :deep(.el-radio__input.is-checked .el-radio__inner) {
  border-color: #ffd633;
  background: #ffd633;
}
.api-key-records :deep(.el-checkbox__input.is-checked .el-checkbox__inner::after) {
  border-color: #10151f;
}
.api-key-records :deep(.el-radio__input.is-checked .el-radio__inner::after) {
  background: #10151f;
}
.api-key-records :deep(.el-form-item__label) {
  color: #10151f;
  font-size: 16px;
  font-weight: 500;
  padding-bottom: 6px;
}
.api-submit {
  width: 100%;
  height: 46px;
  margin-top: 8px;
  border: 0;
  border-radius: 8px;
  background: #ffff38;
  color: #10151f;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}
.api-submit:hover {
  background: #ebeb34;
}
.api-scope-hint {
  margin: 0 0 10px;
  color: #dfb200;
  font-size: 13px;
}
.api-cancel-form {
  display: block;
  width: 100%;
  margin-top: 10px;
  padding: 0;
  border: 0;
  background: none;
  color: #9fa9bd;
  font-size: 13px;
  cursor: pointer;
}
.api-secret-warning {
  margin: 0 0 16px;
  padding: 12px 14px;
  border-radius: 4px;
  background: #fff8dc;
  color: #8a6d00;
  font-size: 13px;
  line-height: 1.7;
}
.api-secret-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
  font-size: 13px;
  color: #6d7585;
}
.api-secret-row > span {
  flex: 0 0 110px;
}
.api-secret-row b {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  color: #10151f;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 500;
}
.api-copy {
  padding: 0;
  border: 0;
  background: none;
  color: #dfb200;
  font-size: 13px;
  cursor: pointer;
}
.api-saved {
  margin-top: 8px;
}
.api-dialog-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 22px;
}
.api-dialog-cancel,
.api-dialog-confirm {
  width: 150px;
  height: 40px;
  border: 0;
  border-radius: 8px;
  font-size: 15px;
  cursor: pointer;
}
.api-dialog-cancel {
  background: #edeff5;
  color: #10151f;
}
.api-dialog-confirm {
  background: #ffff38;
  color: #10151f;
  font-weight: 500;
}
.api-report-meta {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 10px 12px;
  margin: 0 0 16px;
  color: #6d7585;
  font-size: 13px;
}
.api-report-meta dt {
  color: #9fa9bd;
}
.api-report-meta dd {
  margin: 0;
  color: #10151f;
}
.api-download {
  padding: 0;
  border: 0;
  background: none;
  color: #dfb200;
  font-size: 13px;
  cursor: pointer;
}
.api-sign-canvas {
  display: block;
  width: 100%;
  height: 150px;
  margin-top: 8px;
  border: 1px dashed #c0c4cc;
  border-radius: 4px;
  background: #fafbfc;
  cursor: crosshair;
  touch-action: none;
}
.api-clear-sign {
  margin-top: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: #9fa9bd;
  font-size: 13px;
  cursor: pointer;
}
.api-prod-warning {
  margin: 0 0 18px;
  padding: 12px 14px;
  border-radius: 4px;
  background: #fff8dc;
  color: #8a6d00;
  font-size: 13px;
  line-height: 1.7;
}
.key-detail-title {
  margin: 0 0 16px;
  padding-left: 10px;
  border-left: 4px solid #ffd633;
  color: #10151f;
  font-size: 15px;
  font-weight: 600;
}
.key-detail-basic {
  margin-bottom: 28px;
}
.key-detail-basic :deep(.el-descriptions__label) {
  width: 112px;
  background: #f8f9fb;
  color: #6d7585;
  font-weight: 400;
}
.key-detail-basic :deep(.el-descriptions__content) {
  color: #10151f;
  font-size: 14px;
  overflow-wrap: anywhere;
}
.key-detail-note {
  margin-left: 12px;
  color: #9fa9bd;
  font-size: 12px;
}
.key-detail-caption {
  margin: -8px 0 14px;
  color: #9fa9bd;
  font-size: 13px;
  line-height: 1.7;
}
.api-tree {
  max-height: 400px;
  overflow: auto;
  padding-right: 6px;
}
.api-tree :deep(.el-tree-node__content) {
  height: 34px;
}
.api-tree :deep(.el-checkbox__input.is-checked .el-checkbox__inner),
.api-tree :deep(.el-checkbox__input.is-checked.is-disabled .el-checkbox__inner) {
  border-color: #ffd633;
  background: #ffd633;
}
.api-tree :deep(.el-checkbox__input.is-checked .el-checkbox__inner::after),
.api-tree :deep(.el-checkbox__input.is-checked.is-disabled .el-checkbox__inner::after) {
  border-color: #10151f;
}
.api-tree-node {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.api-tree-label {
  color: #10151f;
}
.api-tree-path {
  color: #9fa9bd;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}
.api-tree-tag {
  margin-left: auto;
  padding: 1px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
}
.api-tree-tag-public {
  background: #f5f7fa;
  color: #9fa9bd;
}
</style>
