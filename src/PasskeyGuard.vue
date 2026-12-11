<script setup>
// The gate in front of the intercepted operations. The device decides the flow: when one of the
// bound passkeys lives on this device the dialog asks for the platform check (fingerprint / face),
// and when the account's keys are only on other devices it shows a QR code to scan with one of
// them. With no passkey bound the dialog turns into the binding prompt.
import { computed, ref, watch } from 'vue'
import { passkeyOnThisDevice, passkeys, touchPasskey } from './passkeys'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  titleKey: { type: String, default: 'passkeyVerifyTitle' },
  // Login reads the account it is about to enter, before the session switches, so it passes the
  // list in; everywhere else the signed-in account's list is used.
  keys: { type: Array, default: null },
  // Some screens also accept the usual 2FA codes, the way the product's verification dialog does.
  fallback: { type: Boolean, default: false },
})
// need-bind lets the caller decide where binding happens: pages go to the manage page, while login
// signs the client in first so the page can read that account. fallback lets a screen that also
// accepts codes reopen its usual verification dialog.
const emit = defineEmits(['update:modelValue', 'approved', 'need-bind', 'fallback'])

const mode = ref('biometric')
const verifying = ref(false)
const boundPasskeys = computed(() => props.keys ?? passkeys.value)
const empty = computed(() => boundPasskeys.value.length === 0)
const currentKey = computed(() => passkeyOnThisDevice(boundPasskeys.value))

watch(
  () => props.modelValue,
  (value) => {
    if (!value) return
    verifying.value = false
    // Checking the device is what picks the flow: biometric here, QR when the key is elsewhere.
    mode.value = currentKey.value ? 'biometric' : 'qr'
  },
)

function close() {
  emit('update:modelValue', false)
}
function approve() {
  if (verifying.value || empty.value) return
  const key = currentKey.value ?? boundPasskeys.value[0]
  if (!key) return
  verifying.value = true
  // A real implementation would wait for the platform authenticator here.
  setTimeout(() => {
    // The signed-in page keeps the last-used stamp; login cannot write it before the session moves.
    if (!props.keys) touchPasskey(key.id)
    verifying.value = false
    close()
    emit('approved')
  }, 800)
}
function goBind() {
  close()
  emit('need-bind')
}
function useFallback() {
  close()
  emit('fallback')
}
</script>
<template>
  <el-dialog
    :model-value="!!modelValue"
    :title="empty ? $t('passkeyRequiredTitle') : $t(mode === 'qr' ? 'passkeyQrTitle' : titleKey)"
    width="460px"
    align-center
    @close="close"
  >
    <!-- No passkey bound: the action never runs, the client is sent to the binding page. -->
    <template v-if="empty">
      <p class="passkey-guard-hint">{{ $t('passkeyRequiredHint') }}</p>
      <div class="passkey-guard-actions">
        <button
          type="button"
          class="passkey-guard-cancel"
          @click="close"
        >
          {{ $t('text183') }}
        </button>
        <button
          type="button"
          class="passkey-guard-confirm"
          @click="goBind"
        >
          {{ $t('passkeyRequiredGo') }}
        </button>
      </div>
    </template>

    <!-- This device holds a key: the platform prompt (fingerprint / face / PIN) does the check. -->
    <template v-else-if="mode === 'biometric'">
      <div class="passkey-guard-icon">
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <circle
            cx="24"
            cy="24"
            r="22"
            fill="#fffbe0"
          />
          <g
            fill="none"
            stroke="#d9a600"
            stroke-width="2"
            stroke-linecap="round"
          >
            <path d="M15 24a9 9 0 0 1 18 0" />
            <path d="M18.5 24a5.5 5.5 0 0 1 11 0v7" />
            <path d="M22 24a2 2 0 0 1 4 0v10" />
            <path d="M14 31c.8 2.2 1.8 4.2 3 6" />
            <path d="M34 31c-.8 2.2-1.8 4.2-3 6" />
          </g>
        </svg>
      </div>
      <p class="passkey-guard-title">{{ $t('passkeyUseTitle') }}</p>
      <p class="passkey-guard-sub">{{ $t('passkeyDeviceHint') }}</p>
      <p
        v-if="verifying"
        class="passkey-guard-wait center"
      >
        {{ $t('passkeyVerifying') }}
      </p>
      <button
        type="button"
        class="passkey-guard-start"
        :disabled="verifying"
        @click="approve"
      >
        {{ $t('passkeyStartVerify') }}
      </button>
      <div class="passkey-guard-links">
        <button
          type="button"
          class="passkey-guard-link"
          @click="mode = 'qr'"
        >
          {{ $t('passkeyUnsupported') }}
        </button>
        <button
          v-if="fallback"
          type="button"
          class="passkey-guard-link"
          @click="useFallback"
        >
          {{ $t('passkeyOtherMethod') }}
        </button>
      </div>
    </template>

    <!-- The key lives on another device: scan this code with it. -->
    <template v-else>
      <p class="passkey-guard-hint">{{ $t('passkeyQrHint') }}</p>
      <div class="passkey-guard-qr" />
      <p
        v-if="verifying"
        class="passkey-guard-wait center"
      >
        {{ $t('passkeyVerifying') }}
      </p>
      <div class="passkey-guard-actions">
        <button
          type="button"
          class="passkey-guard-cancel"
          @click="currentKey ? (mode = 'biometric') : close()"
        >
          {{ currentKey ? $t('passkeyQrBack') : $t('text183') }}
        </button>
        <button
          type="button"
          class="passkey-guard-confirm"
          :disabled="verifying"
          @click="approve"
        >
          {{ $t('passkeyQrMock') }}
        </button>
      </div>
      <div class="passkey-guard-links">
        <button
          type="button"
          class="passkey-guard-link"
          @click="goBind"
        >
          {{ $t('passkeyQrNoDevice') }}
        </button>
        <button
          v-if="fallback"
          type="button"
          class="passkey-guard-link"
          @click="useFallback"
        >
          {{ $t('passkeyOtherMethod') }}
        </button>
      </div>
    </template>
  </el-dialog>
</template>
<style scoped>
.passkey-guard-hint {
  margin: 0 0 16px;
  color: #697585;
  font-size: 13px;
  line-height: 1.7;
}
.passkey-guard-icon {
  width: 56px;
  height: 56px;
  margin: 4px auto 10px;
}
.passkey-guard-icon svg {
  width: 100%;
  height: 100%;
}
.passkey-guard-title {
  margin: 0;
  color: #171d27;
  font-size: 18px;
  font-weight: 600;
  text-align: center;
}
.passkey-guard-sub {
  margin: 8px 0 0;
  color: #9aa2ad;
  font-size: 13px;
  text-align: center;
}
.passkey-guard-start {
  display: block;
  width: 240px;
  height: 42px;
  margin: 26px auto 0;
  border: 0;
  border-radius: 4px;
  background: #f5ff18;
  color: #111;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.passkey-guard-start:disabled {
  background: #e6ea9b;
  color: #6f7783;
  cursor: default;
}
.passkey-guard-links {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin-top: 14px;
}
.passkey-guard-wait {
  margin: 14px 0 0;
  color: #d9a600;
  font-size: 13px;
}
.passkey-guard-wait.center {
  text-align: center;
}
.passkey-guard-link {
  padding: 0;
  border: 0;
  background: none;
  color: #d9a600;
  font-size: 13px;
  cursor: pointer;
}
.passkey-guard-qr {
  width: 156px;
  height: 156px;
  margin: 6px auto 0;
  background: repeating-conic-gradient(#111 0 25%, #fff 0 50%) 0/14px 14px;
}
.passkey-guard-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}
.passkey-guard-cancel,
.passkey-guard-confirm {
  width: 140px;
  height: 40px;
  border: 0;
  border-radius: 4px;
  font-size: 15px;
  cursor: pointer;
}
.passkey-guard-cancel {
  background: #eef0f5;
  color: #171d27;
}
.passkey-guard-confirm {
  background: #f5ff18;
  color: #111;
  font-weight: 600;
}
.passkey-guard-confirm:disabled {
  background: #e6ea9b;
  color: #6f7783;
  cursor: default;
}
</style>
